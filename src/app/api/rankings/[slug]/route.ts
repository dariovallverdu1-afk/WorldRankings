import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const ranking = await prisma.ranking.findUnique({
      where: { slug },
      include: {
        category: true,
        entries: {
          orderBy: {
            position: 'asc',
          },
          include: {
            entity: true,
          },
        },
      },
    });

    if (!ranking) {
      return NextResponse.json(
        { error: 'Ranking no encontrado' },
        { status: 404 }
      );
    }

    // Incrementar el contador de visitas de manera asíncrona para estadísticas de popularidad
    prisma.ranking
      .update({
        where: { id: ranking.id },
        data: { views: { increment: 1 } },
      })
      .catch((err) => console.error('Error al actualizar vistas:', err));

    return NextResponse.json(ranking);
  } catch (error) {
    console.error('Error in GET /api/rankings/[slug]:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
