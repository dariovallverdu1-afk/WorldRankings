import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const routes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
  ];

  try {
    // Obtener todos los rankings para el sitemap
    const rankings = await prisma.ranking.findMany({
      select: { slug: true, createdAt: true },
    });

    const rankingRoutes = rankings.map((ranking) => ({
      url: `${baseUrl}/ranking/${ranking.slug}`,
      lastModified: ranking.createdAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    // Obtener todas las entidades
    const entities = await prisma.entity.findMany({
      select: { slug: true, type: true },
    });

    const entityRoutes = entities.map((entity) => ({
      url: `${baseUrl}/${entity.type}/${entity.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));

    return [...routes, ...rankingRoutes, ...entityRoutes];
  } catch (error) {
    console.error('Error generando sitemap:', error);
    return routes;
  }
}
