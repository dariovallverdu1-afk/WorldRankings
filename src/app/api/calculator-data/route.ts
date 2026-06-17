import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

interface MinMax {
  min: number;
  max: number;
}

export async function GET() {
  try {
    const rankingSlugs = [
      'ciudades-mas-seguras-del-mundo',
      'destinos-turisticos-mas-seguros',
      'paises-con-mayor-salario-medio',
      'paises-con-mayor-pib-per-capita',
      'ciudades-con-coste-de-vida-mas-asequible-para-estudiantes',
      'ciudades-con-menor-contaminacion',
      'ciudades-mas-sostenibles-del-mundo',
      'ciudades-con-mejor-transporte-publico',
      'paises-con-mejor-sanidad',
      'paises-con-mayor-numero-de-medicos-por-habitante',
      'paises-con-mayor-esperanza-de-vida'
    ];

    // Mapeo de slugs de ranking a los 5 factores de calidad de vida
    const categoryMapping: { [slug: string]: string } = {
      'ciudades-mas-seguras-del-mundo': 'seguridad',
      'destinos-turisticos-mas-seguros': 'seguridad',
      
      'paises-con-mayor-salario-medio': 'salario',
      'paises-con-mayor-pib-per-capita': 'salario',
      'ciudades-con-coste-de-vida-mas-asequible-para-estudiantes': 'salario',
      
      'ciudades-con-menor-contaminacion': 'aire',
      'ciudades-mas-sostenibles-del-mundo': 'aire',
      
      'ciudades-con-mejor-transporte-publico': 'transporte',
      
      'paises-con-mejor-sanidad': 'sanidad',
      'paises-con-mayor-numero-de-medicos-por-habitante': 'sanidad',
      'paises-con-mayor-esperanza-de-vida': 'sanidad'
    };

    // Obtener todos los entries para estos rankings
    const entries = await prisma.rankingEntry.findMany({
      where: {
        ranking: {
          slug: { in: rankingSlugs }
        }
      },
      include: {
        ranking: true
      }
    });

    // Calcular los valores mínimo y máximo para cada ranking individual para normalizar
    const minMaxMap: { [slug: string]: MinMax } = {};
    entries.forEach((entry) => {
      const slug = entry.ranking.slug;
      if (!minMaxMap[slug]) {
        minMaxMap[slug] = { min: entry.score, max: entry.score };
      } else {
        minMaxMap[slug].min = Math.min(minMaxMap[slug].min, entry.score);
        minMaxMap[slug].max = Math.max(minMaxMap[slug].max, entry.score);
      }
    });

    // Obtener todas las entidades de tipo pais y ciudad
    const entities = await prisma.entity.findMany({
      where: {
        type: { in: ['pais', 'ciudad'] }
      }
    });

    // Agrupar los entries por entidad
    const entityEntriesMap: { [entityId: number]: typeof entries } = {};
    entries.forEach((entry) => {
      if (entry.entityId) {
        if (!entityEntriesMap[entry.entityId]) {
          entityEntriesMap[entry.entityId] = [];
        }
        entityEntriesMap[entry.entityId].push(entry);
      }
    });

    // Procesar y normalizar factores para cada entidad
    const result = entities.map((entity) => {
      const myEntries = entityEntriesMap[entity.id] || [];

      // Inicializar scores de factores
      const factorScores: { [factor: string]: number[] } = {
        seguridad: [],
        salario: [],
        aire: [],
        transporte: [],
        sanidad: []
      };

      // Calcular score normalizado para cada entry de esta entidad
      myEntries.forEach((entry) => {
        const slug = entry.ranking.slug;
        const factor = categoryMapping[slug];
        if (factor) {
          const limits = minMaxMap[slug];
          if (limits) {
            const range = limits.max - limits.min;
            // Evitar división por cero
            const normalized = range > 0 
              ? ((entry.score - limits.min) / range) * 100 
              : 100;
            factorScores[factor].push(normalized);
          }
        }
      });

      // Calcular el promedio por factor (o dejar en 50 neutral si no tiene datos)
      const getAverageFactor = (factor: string) => {
        const scores = factorScores[factor];
        if (scores.length === 0) return 50.0; // Puntuación neutral por defecto
        const sum = scores.reduce((acc, val) => acc + val, 0);
        return Math.round((sum / scores.length) * 10) / 10;
      };

      return {
        id: entity.id,
        name: entity.name,
        slug: entity.slug,
        type: entity.type,
        seguridad: getAverageFactor('seguridad'),
        salario: getAverageFactor('salario'),
        aire: getAverageFactor('aire'),
        transporte: getAverageFactor('transporte'),
        sanidad: getAverageFactor('sanidad')
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in GET /api/calculator-data:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al obtener datos de la calculadora' },
      { status: 500 }
    );
  }
}
