import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim() === '') {
      return NextResponse.json({ rankings: [], entities: [] });
    }

    const trimmedQuery = query.trim();

    // Buscar rankings que coincidan
    const rankings = await prisma.ranking.findMany({
      where: {
        OR: [
          { title: { contains: trimmedQuery } },
          { description: { contains: trimmedQuery } },
        ],
      },
      include: {
        category: true,
      },
      take: 5,
    });

    // Buscar entidades que coincidan
    const entities = await prisma.entity.findMany({
      where: {
        OR: [
          { name: { contains: trimmedQuery } },
          { description: { contains: trimmedQuery } },
        ],
      },
      take: 5,
    });

    return NextResponse.json({
      rankings,
      entities,
    });
  } catch (error) {
    console.error('Error in GET /api/search:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al realizar la búsqueda' },
      { status: 500 }
    );
  }
}
