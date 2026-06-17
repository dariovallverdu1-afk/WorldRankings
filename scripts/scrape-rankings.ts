import { PrismaClient } from '@prisma/client';
import * as cheerio from 'cheerio';

const prisma = new PrismaClient();

function nameToSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
    .replace(/[^a-z0-9]+/g, '-') // Caracteres no alfanuméricos por guion
    .replace(/(^-|-$)/g, ''); // Quitar guiones sobrantes
}

async function scrapeLifeExpectancy() {
  console.log('Iniciando scraping de esperanza de vida desde Wikipedia...');
  const url = 'https://es.wikipedia.org/wiki/Anexo:Pa%C3%ADses_por_esperanza_de_vida';

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'AutoRank-Scraper/1.0 (contact@autorank.com; Client build)',
      },
    });

    if (!response.ok) {
      throw new Error(`Error al descargar la página de Wikipedia: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const scrapedData = new Map<string, number>();

    // Buscar todas las tablas de Wikipedia
    const tables = $('table');
    let matchedRowsCount = 0;

    tables.each((tableIdx, table) => {
      const rows = $(table).find('tr');
      rows.each((rowIdx, row) => {
        const tds = $(row).find('td');
        if (tds.length >= 2) {
          // Extraer el nombre del país del primer td, evitando archivos o enlaces especiales
          let countryName = '';
          $(tds[0]).find('a').each((i, el) => {
            const href = $(el).attr('href') || '';
            const text = $(el).text().trim();
            if (text && !href.includes('/Archivo:') && !href.includes('Special:') && !href.includes('Especial:')) {
              countryName = text;
            }
          });

          // Si no encontramos enlaces de país válidos, intentamos el texto directo del td
          if (!countryName) {
            countryName = $(tds[0]).text().replace(/\n/g, ' ').trim();
          }

          // Extraer la esperanza de vida (segundo td, combined expectancy)
          const expectancyText = $(tds[1]).text().trim();
          const expectancy = parseFloat(expectancyText.replace(',', '.')); // Soporte para decimales con coma o punto

          if (countryName && !isNaN(expectancy) && expectancy > 30 && expectancy < 100) {
            const slug = nameToSlug(countryName);
            // Guardar solo si es el primer encuentro para evitar duplicados en diferentes secciones
            if (!scrapedData.has(slug)) {
              scrapedData.set(slug, expectancy);
              matchedRowsCount++;
            }
          }
        }
      });
    });

    console.log(`Scraping completado. Se extrajeron ${matchedRowsCount} países con puntuaciones válidas.`);

    // Obtener el ranking de la base de datos
    const ranking = await prisma.ranking.findUnique({
      where: { slug: 'paises-con-mayor-esperanza-de-vida' },
      include: {
        entries: {
          include: {
            entity: true,
          },
        },
      },
    });

    if (!ranking) {
      console.error('El ranking "paises-con-mayor-esperanza-de-vida" no existe en la base de datos.');
      return;
    }

    console.log(`Procesando actualizaciones para el ranking: "${ranking.title}"`);
    const originalPositions = new Map<number, number>();
    
    // Guardar posiciones originales para el cálculo de variación
    for (const entry of ranking.entries) {
      originalPositions.set(entry.id, entry.position);
    }

    // Actualizar scores en la base de datos de forma individual
    let updatedCount = 0;
    for (const entry of ranking.entries) {
      if (!entry.entity) continue;
      
      const entitySlug = entry.entity.slug;
      
      // Buscar en los datos escrapeados
      let scrapedScore = scrapedData.get(entitySlug);

      // Mapeos manuales comunes por discrepancias de nombres en Wikipedia
      if (scrapedScore === undefined) {
        if (entitySlug === 'estados-unidos') scrapedScore = scrapedData.get('estados-unidos');
        else if (entitySlug === 'corea-del-sur') scrapedScore = scrapedData.get('corea-del-sur') || scrapedData.get('republica-de-corea');
        else if (entitySlug === 'reino-unido') scrapedScore = scrapedData.get('reino-unido');
      }

      if (scrapedScore !== undefined) {
        console.log(`- Entidad "${entry.entityName}": actualizando score ${entry.score} -> ${scrapedScore}`);
        await prisma.rankingEntry.update({
          where: { id: entry.id },
          data: { score: scrapedScore },
        });
        updatedCount++;
      } else {
        console.log(`- Entidad "${entry.entityName}" (slug: ${entitySlug}): no se encontraron nuevos datos de scraping.`);
      }
    }

    console.log(`Actualizados los scores de ${updatedCount} de ${ranking.entries.length} entidades.`);

    // Recalcular posiciones y variaciones
    console.log('Recalculando posiciones y variaciones...');
    const updatedEntries = await prisma.rankingEntry.findMany({
      where: { rankingId: ranking.id },
      orderBy: { score: 'desc' },
    });

    for (let i = 0; i < updatedEntries.length; i++) {
      const entry = updatedEntries[i];
      const newPosition = i + 1;
      const oldPosition = originalPositions.get(entry.id) || newPosition;
      const variation = oldPosition - newPosition;

      await prisma.rankingEntry.update({
        where: { id: entry.id },
        data: {
          position: newPosition,
          variation: variation,
        },
      });

      console.log(`  [Puesto ${newPosition}] ${entry.entityName} - Score: ${entry.score} (Variación: ${variation > 0 ? '+' : ''}${variation})`);
    }

    console.log('¡Actualización de posiciones e historial completada con éxito!');

  } catch (error) {
    console.error('Error durante el proceso de scraping:', error);
  } finally {
    await prisma.$disconnect();
  }
}

scrapeLifeExpectancy();
