import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { ArrowLeft, ArrowRight, Award, TrendingUp, TrendingDown, Minus, Eye, Calendar, Tag, ExternalLink } from 'lucide-react';
import ViewCounterIncrement from '@/components/ViewCounterIncrement';
import { FavoriteButton, DownloadCSVButton } from '@/components/RankingActions';
import VoteControls from '@/components/VoteControls';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Generación dinámica de metadatos SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const ranking = await prisma.ranking.findUnique({
      where: { slug },
      include: { category: true },
    });

    if (!ranking) {
      return {
        title: 'Ranking no encontrado | AutoRank',
        description: 'El ranking solicitado no existe o ha sido movido.',
      };
    }

    return {
      title: `${ranking.title} - Tabla Comparativa | AutoRank`,
      description: `${ranking.description} Consulta la clasificación oficial, puntuaciones y variaciones en la categoría de ${ranking.category.name}.`,
      openGraph: {
        title: `${ranking.title} | AutoRank`,
        description: ranking.description,
        type: 'article',
        publishedTime: ranking.createdAt.toISOString(),
      },
    };
  } catch (error) {
    return {
      title: 'Ranking | AutoRank',
    };
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  let ranking = null;

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('user_session');
  const isLoggedIn = !!sessionCookie?.value;
  let userData: any = null;
  if (isLoggedIn) {
    try {
      userData = JSON.parse(sessionCookie!.value);
    } catch (e) {}
  }

  try {
    const tempRanking = await prisma.ranking.findUnique({
      where: { slug },
      select: { category: { select: { slug: true } } },
    });

    if (tempRanking) {
      const isCommunity = tempRanking.category.slug === 'comunidad';

      ranking = await prisma.ranking.findUnique({
        where: { slug },
        include: {
          category: true,
          entries: {
            orderBy: isCommunity
              ? [
                  { voteCount: 'desc' },
                  { id: 'asc' },
                ]
              : {
                  position: 'asc',
                },
            include: {
              entity: true,
              votes: {
                where: {
                  userId: userData?.id ?? -1,
                },
              },
            },
          },
        },
      });
    }
  } catch (error) {
    console.error('Error al obtener ranking:', error);
  }

  if (!ranking) {
    notFound();
  }

  let relatedRankings: any[] = [];
  if (ranking) {
    try {
      relatedRankings = await prisma.ranking.findMany({
        where: {
          categoryId: ranking.categoryId,
          NOT: { id: ranking.id },
        },
        include: {
          category: true,
          _count: {
            select: { entries: true },
          },
        },
        take: 3,
      });
    } catch (e) {
      console.error('Error loading related rankings:', e);
    }
  }

  let isFavorited = false;

  if (isLoggedIn && userData) {
    try {
      const favorite = await prisma.favorite.findUnique({
        where: {
          userId_rankingId: {
            userId: userData.id,
            rankingId: ranking.id,
          },
        },
      });
      isFavorited = !!favorite;
    } catch (e) {
      console.error('Error checking favorite:', e);
    }
  }

  // Enlaces de afiliación contextuales sutiles
  const categorySlug = ranking.category.slug;
  let affiliateData = null;

  if (categorySlug === 'educacion') {
    affiliateData = {
      text: '¿Te interesa estudiar fuera? Encuentra residencias de estudiantes verificadas y recomendadas.',
      linkText: 'Explorar Residencias en Student.com',
      url: 'https://www.student.com/?utm_source=autorank'
    };
  } else if (categorySlug === 'economia') {
    affiliateData = {
      text: '¿Quieres hacer crecer tu capital? Compara brókers regulados para invertir con comisiones mínimas.',
      linkText: 'Ver Brókers en Trade Republic',
      url: 'https://traderepublic.com/?utm_source=autorank'
    };
  } else if (categorySlug === 'calidad-de-vida') {
    affiliateData = {
      text: '¿Pensando en mudarte a otra ciudad? Encuentra alojamientos de alquiler verificado y seguros.',
      linkText: 'Buscar Pisos en Uniplaces',
      url: 'https://www.uniplaces.com/?utm_source=autorank'
    };
  } else if (categorySlug === 'salud') {
    affiliateData = {
      text: 'Viaja seguro al extranjero. Compara las coberturas médicas y obtén un 5% de descuento directo.',
      linkText: 'Contratar Seguro con IATI',
      url: 'https://www.iatiseguros.com/?utm_source=autorank'
    };
  } else if (categorySlug === 'seguridad-y-turismo') {
    affiliateData = {
      text: 'Planifica tu próxima escapada segura. Compara aerolíneas y encuentra billetes al mejor precio.',
      linkText: 'Buscar Vuelos en Skyscanner',
      url: 'https://www.skyscanner.net/?utm_source=autorank'
    };
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Registrador de visitas únicas por cookies */}
      <ViewCounterIncrement slug={slug} />

      {/* Botón Volver */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Volver al Inicio
        </Link>
      </div>

      {/* Encabezado del Ranking */}
      <section className="flex flex-col gap-4 p-6 md:p-8 rounded-3xl relative overflow-hidden glass-panel">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold text-primary">
            <Tag className="w-3.5 h-3.5" />
            {ranking.category.name}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Eye className="w-4 h-4" />
            {ranking.views.toLocaleString()} visitas
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Calendar className="w-4 h-4" />
            {new Date(ranking.createdAt).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight gradient-title">
          {ranking.title}
        </h1>

        <p className="text-base md:text-lg text-muted max-w-4xl leading-relaxed">
          {ranking.description}
        </p>

        {/* Botones de Acción (Ventajas de Sesión) */}
        <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-border/30">
          <FavoriteButton rankingSlug={slug} initialFavorited={isFavorited} isLoggedIn={isLoggedIn} />
          <DownloadCSVButton rankingTitle={ranking.title} isLoggedIn={isLoggedIn} entries={ranking.entries} />
        </div>
      </section>

      {/* Enlace de Afiliado Contextual Sutil */}
      {affiliateData && (
        <div className="glass-panel p-5 rounded-3xl border border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs bg-muted-background/5 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex flex-col gap-1 text-left">
            <span className="text-[9px] font-extrabold text-muted uppercase tracking-wider opacity-60">
              Servicio Colaborador Recomendado
            </span>
            <p className="text-muted leading-relaxed font-semibold">
              {affiliateData.text}
            </p>
          </div>
          <a
            href={affiliateData.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-4 py-2 bg-primary/10 border border-primary/20 hover:bg-primary hover:text-white rounded-xl text-primary font-bold transition-all duration-200 shrink-0 text-center justify-center cursor-pointer group"
          >
            {affiliateData.linkText}
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>
      )}

      {/* Tabla de Rankings */}
      <section className="bg-card border border-border rounded-3xl shadow-lg overflow-hidden opacity-0 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted-background/40">
                <th className="px-6 py-4.5 text-xs font-bold uppercase tracking-wider text-muted w-20 text-center">
                  Posición
                </th>
                <th className="px-6 py-4.5 text-xs font-bold uppercase tracking-wider text-muted">
                  Nombre
                </th>
                <th className="px-6 py-4.5 text-xs font-bold uppercase tracking-wider text-muted text-right w-36">
                  Puntuación
                </th>
                <th className="px-6 py-4.5 text-xs font-bold uppercase tracking-wider text-muted text-center w-36">
                  Variación
                </th>
                <th className="px-6 py-4.5 text-xs font-bold uppercase tracking-wider text-muted text-center w-28">
                  Votos
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ranking.entries.map((entry, index) => {
                const isCommunity = ranking.category.slug === 'comunidad';
                const displayPosition = isCommunity ? index + 1 : entry.position;
                const userVoteValue = entry.votes && entry.votes.length > 0 ? entry.votes[0].value : 0;
                
                const entityPath = entry.entity
                  ? `/${entry.entity.type}/${entry.entity.slug}`
                  : `/${ranking.title.toLowerCase().includes('universidad') ? 'universidad' : ranking.title.toLowerCase().includes('ciudad') ? 'ciudad' : 'pais'}/${entry.entityName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}`;

                return (
                  <tr
                    key={entry.id}
                    className="hover:bg-muted-background/25 transition-colors group/row"
                  >
                    {/* Posición con medallas para el top 3 */}
                    <td className="px-6 py-4 text-center font-bold">
                      <div className="flex justify-center">
                        {displayPosition === 1 ? (
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-sm text-sm">
                            🥇
                          </span>
                        ) : displayPosition === 2 ? (
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-400/10 text-slate-500 dark:text-slate-300 border border-slate-400/20 shadow-sm text-sm">
                            🥈
                          </span>
                        ) : displayPosition === 3 ? (
                          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-700/10 text-amber-700 dark:text-amber-500 border border-amber-700/20 shadow-sm text-sm">
                            🥉
                          </span>
                        ) : (
                          <span className="text-muted/80">{displayPosition}</span>
                        )}
                      </div>
                    </td>

                    {/* Nombre clickable con enlace amigable */}
                    <td className="px-6 py-4">
                      <Link
                        href={entityPath}
                        className="font-bold text-foreground hover:text-primary transition-colors group-hover/row:underline decoration-primary/30 decoration-2 underline-offset-4"
                      >
                        {entry.entityName}
                      </Link>
                    </td>

                    {/* Puntuación */}
                    <td className="px-6 py-4 text-right font-semibold text-foreground">
                      {entry.score.toLocaleString('es-ES')}
                    </td>

                    {/* Variación */}
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <VariationBadge value={entry.variation} />
                      </div>
                    </td>

                    {/* Votos */}
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <VoteControls
                          rankingEntryId={entry.id}
                          initialVoteCount={entry.voteCount}
                          initialUserVote={userVoteValue}
                          isLoggedIn={isLoggedIn}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {ranking.entries.length === 0 && (
          <div className="text-center py-12 text-muted text-sm">
            Este ranking aún no contiene entradas de clasificación.
          </div>
        )}
      </section>

      {/* Rankings Relacionados */}
      {relatedRankings.length > 0 && (
        <section className="flex flex-col gap-6 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-350">
          <h2 className="text-2xl font-bold text-foreground">
            Otros Rankings Relacionados
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedRankings.map((relRanking) => (
              <Link
                key={relRanking.id}
                href={`/ranking/${relRanking.slug}`}
                className="group flex flex-col justify-between p-6 rounded-2xl glass-panel glow-card relative overflow-hidden transition-all duration-300"
              >
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-bold text-primary px-2.5 py-0.5 bg-primary/10 border border-primary/20 rounded-full w-fit">
                    {relRanking.category.name}
                  </span>
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {relRanking.title}
                  </h3>
                  <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                    {relRanking.description}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50 text-xs">
                  <span className="text-muted font-medium">
                    {relRanking._count.entries} entidades
                  </span>
                  <span className="font-bold text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                    Ver más
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// Componente Badge de Variación
function VariationBadge({ value }: { value: number }) {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-success bg-success/10 rounded-full border border-success/20">
        <TrendingUp className="w-3.5 h-3.5" />
        +{value}
      </span>
    );
  }

  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-danger bg-danger/10 rounded-full border border-danger/20">
        <TrendingDown className="w-3.5 h-3.5" />
        {value}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-muted bg-muted-background rounded-full border border-border">
      <Minus className="w-3.5 h-3.5" />
      0
    </span>
  );
}
