import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get('category');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const skip = (page - 1) * limit;

    // Construir filtros
    const where: any = {};

    if (categorySlug) {
      where.category = {
        slug: categorySlug,
      };
    }

    if (search) {
      where.title = {
        contains: search,
      };
    }

    // Obtener total de registros para paginación
    const total = await prisma.ranking.count({ where });

    // Obtener rankings
    const rankings = await prisma.ranking.findMany({
      where,
      include: {
        category: true,
        _count: {
          select: { entries: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    return NextResponse.json({
      rankings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error in GET /api/rankings:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al obtener rankings' },
      { status: 500 }
    );
  }
}
