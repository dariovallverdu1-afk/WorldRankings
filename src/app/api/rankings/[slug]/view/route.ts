import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // Obtener la cookie de rankings vistos
    const cookieStore = await cookies();
    const viewedCookie = cookieStore.get('viewed_rankings');
    let viewedSlugs: string[] = [];

    if (viewedCookie?.value) {
      try {
        viewedSlugs = JSON.parse(viewedCookie.value);
      } catch (err) {
        console.error('Error parseando cookie viewed_rankings:', err);
        viewedSlugs = [];
      }
    }

    let updatedViewsCount = 0;

    // Verificar si el slug ya fue visitado en las últimas 24h
    if (!viewedSlugs.includes(slug)) {
      // Incrementar visitas en base de datos
      const updatedRanking = await prisma.ranking.update({
        where: { slug },
        data: {
          views: { increment: 1 },
        },
        select: { views: true },
      });
      
      updatedViewsCount = updatedRanking.views;

      // Actualizar la cookie agregando el nuevo slug
      viewedSlugs.push(slug);
      
      cookieStore.set({
        name: 'viewed_rankings',
        value: JSON.stringify(viewedSlugs),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24, // 24 horas de vigencia
        path: '/',
      });
      
      return NextResponse.json({
        success: true,
        counted: true,
        views: updatedViewsCount,
      });
    } else {
      // Si ya está visto, solo leemos el valor actual
      const ranking = await prisma.ranking.findUnique({
        where: { slug },
        select: { views: true },
      });
      
      return NextResponse.json({
        success: true,
        counted: false,
        views: ranking?.views || 0,
      });
    }
  } catch (error) {
    console.error('Error en POST /api/rankings/[slug]/view:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al procesar la visita' },
      { status: 500 }
    );
  }
}
