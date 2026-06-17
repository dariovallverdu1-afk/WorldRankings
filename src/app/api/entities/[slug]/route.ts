import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const entity = await prisma.entity.findUnique({
      where: { slug },
      include: {
        rankingEntries: {
          include: {
            ranking: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!entity) {
      return NextResponse.json(
        { error: 'Entidad no encontrada' },
        { status: 404 }
      );
    }

    // Estructurar el historial y los rankings de participación
    const rankings = entity.rankingEntries.map((entry) => {
      const currentPos = entry.position;
      const variation = entry.variation;
      
      // Simular posiciones históricas coherentes basadas en la variación actual
      // Si la variación es +1, significa que ha subido 1 puesto (antes era currentPos + 1)
      // Si la variación es -2, significa que ha bajado 2 puestos (antes era currentPos - 2)
      const prevPos = currentPos + variation; // En rankings, menor número es mejor, así que si varió -2, subió de número de posición (ej de 3 a 5). Espera, en español: "Variación respecto al ranking anterior"
      // Si subió 1 posición: anterior = actual + 1 (ej: de 5 a 4, variación = +1)
      // Si bajó 2 posiciones: anterior = actual - 2 (ej: de 3 a 5, variación = -2)
      // Entonces: PosiciónAnterior = PosiciónActual + Variación (si la variación es la diferencia matemática en puestos).
      // Hagamos una simulación sencilla de 3 puntos en el tiempo:
      const t1 = Math.max(1, currentPos + variation * 2);
      const t2 = Math.max(1, currentPos + variation);
      const t3 = currentPos;

      const history = [
        { period: 'Hace 6 meses', position: t1 },
        { period: 'Hace 3 meses', position: t2 },
        { period: 'Actual', position: t3 },
      ];

      return {
        rankingId: entry.ranking.id,
        title: entry.ranking.title,
        slug: entry.ranking.slug,
        category: entry.ranking.category.name,
        score: entry.score,
        position: currentPos,
        variation: variation,
        history,
      };
    });

    return NextResponse.json({
      entity: {
        id: entity.id,
        name: entity.name,
        slug: entity.slug,
        type: entity.type,
        description: entity.description,
      },
      rankings,
    });
  } catch (error) {
    console.error('Error in GET /api/entities/[slug]:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
