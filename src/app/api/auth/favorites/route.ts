import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

// Obtener los favoritos del usuario actual
export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('user_session');

    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const userData = JSON.parse(sessionCookie.value);
    
    const favorites = await prisma.favorite.findMany({
      where: { userId: userData.id },
      include: {
        ranking: {
          include: {
            category: true,
            _count: {
              select: { entries: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      favorites: favorites.map((fav) => fav.ranking),
    });
  } catch (error) {
    console.error('Error en GET /api/auth/favorites:', error);
    return NextResponse.json(
      { error: 'Error al obtener favoritos' },
      { status: 500 }
    );
  }
}

// Agregar o quitar de favoritos (toggle)
export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('user_session');

    if (!sessionCookie?.value) {
      return NextResponse.json({ error: 'Debe iniciar sesión para guardar favoritos' }, { status: 401 });
    }

    const userData = JSON.parse(sessionCookie.value);
    const { rankingSlug } = await request.json();

    if (!rankingSlug) {
      return NextResponse.json({ error: 'Falta rankingSlug' }, { status: 400 });
    }

    // Buscar el ranking por slug
    const ranking = await prisma.ranking.findUnique({
      where: { slug: rankingSlug },
    });

    if (!ranking) {
      return NextResponse.json({ error: 'Ranking no encontrado' }, { status: 404 });
    }

    // Verificar si ya existe en favoritos
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_rankingId: {
          userId: userData.id,
          rankingId: ranking.id,
        },
      },
    });

    if (existingFavorite) {
      // Si existe, lo removemos
      await prisma.favorite.delete({
        where: { id: existingFavorite.id },
      });

      return NextResponse.json({
        success: true,
        favorited: false,
        message: 'Ranking removido de favoritos',
      });
    } else {
      // Si no existe, lo creamos
      await prisma.favorite.create({
        data: {
          userId: userData.id,
          rankingId: ranking.id,
        },
      });

      return NextResponse.json({
        success: true,
        favorited: true,
        message: 'Ranking guardado en favoritos',
      });
    }
  } catch (error) {
    console.error('Error en POST /api/auth/favorites:', error);
    return NextResponse.json(
      { error: 'Error interno al procesar favoritos' },
      { status: 500 }
    );
  }
}
