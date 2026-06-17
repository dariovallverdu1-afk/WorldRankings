import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { ArrowLeft, MapPin, Award, History, TrendingUp, TrendingDown, Minus, Info, ExternalLink } from 'lucide-react';
import EntityHistoryChart from '@/components/EntityHistoryChart';
import ShareCardButton from '@/components/ShareCardButton';

interface PageProps {
  params: Promise<{ type: string; slug: string }>;
}

// Generación dinámica de metadatos SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type, slug } = await params;
  try {
    const entity = await prisma.entity.findUnique({
      where: { slug },
    });

    if (!entity || entity.type !== type) {
      return {
        title: 'Entidad no encontrada | AutoRank',
        description: 'La entidad solicitada no existe o ha sido movida.',
      };
    }

    const readableType =
      entity.type === 'pais' ? 'país' : entity.type === 'ciudad' ? 'ciudad' : 'universidad';

    return {
      title: `${entity.name} - Rankings e Historial de Posiciones | AutoRank`,
      description: `Consulta el perfil detallado de ${entity.name}. Descubre su posición histórica, puntuación y evolución en los rankings internacionales como ${readableType}.`,
      openGraph: {
        title: `${entity.name} | AutoRank`,
        description: `Información general y rankings históricos de ${entity.name}.`,
        type: 'profile',
      },
    };
  } catch (error) {
    return {
      title: 'Perfil de Entidad | AutoRank',
    };
  }
}

export default async function Page({ params }: PageProps) {
  const { type, slug } = await params;
  let entity = null;

  try {
    entity = await prisma.entity.findUnique({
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
  } catch (error) {
    console.error('Error al obtener entidad:', error);
  }

  // Si no existe la entidad, o la ruta de tipo no coincide (ej: acceder a /ciudad/espana en lugar de /pais/espana)
  if (!entity || entity.type !== type) {
    notFound();
  }

  const readableType =
    entity.type === 'pais' ? 'País' : entity.type === 'ciudad' ? 'Ciudad' : 'Universidad';

  // Enlaces de afiliación contextuales sutiles para entidades
  let affiliateLinks: Array<{ label: string; url: string; service: string }> = [];
  if (entity.type === 'pais') {
    affiliateLinks = [
      {
        label: 'Requisitos de Visado y Entrada',
        url: 'https://www.ivisa.com/?utm_source=autorank',
        service: 'iVisa'
      },
      {
        label: 'Seguro de Viaje Recomendado',
        url: 'https://www.iatiseguros.com/?utm_source=autorank',
        service: 'IATI Seguros'
      }
    ];
  } else if (entity.type === 'ciudad') {
    affiliateLinks = [
      {
        label: `Vuelos Baratos a ${entity.name}`,
        url: `https://www.skyscanner.net/g/referrals/v1/flights?destination=${encodeURIComponent(entity.name)}&utm_source=autorank`,
        service: 'Skyscanner'
      },
      {
        label: `Alojamientos y Hoteles en ${entity.name}`,
        url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(entity.name)}&utm_source=autorank`,
        service: 'Booking.com'
      }
    ];
  } else if (entity.type === 'universidad') {
    affiliateLinks = [
      {
        label: 'Buscar Residencia Universitaria',
        url: 'https://www.student.com/?utm_source=autorank',
        service: 'Student.com'
      },
      {
        label: 'Cursos Preparatorios TOEFL / IELTS',
        url: 'https://www.coursera.org/?utm_source=autorank',
        service: 'Coursera'
      }
    ];
  }

  return (
    <div className="flex flex-col gap-8">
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

      {/* Perfil de la Entidad */}
      <section className="bg-card border border-border rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between shadow-sm relative overflow-hidden">
        <div className="flex flex-col gap-4 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full text-xs font-bold text-accent capitalize">
              <MapPin className="w-3.5 h-3.5" />
              {readableType}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
            {entity.name}
          </h1>

          <div className="flex items-start gap-2 text-muted mt-2">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm md:text-base leading-relaxed">
              {entity.description || 'No hay descripción detallada disponible para esta entidad en este momento.'}
            </p>
          </div>
        </div>

        {/* Botón de Compartir Ficha Coleccionable */}
        <div className="shrink-0">
          <ShareCardButton
            entityName={entity.name}
            entityType={entity.type}
            rankingEntries={entity.rankingEntries}
          />
        </div>
      </section>

      {/* Rankings en los que aparece */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Lista de Rankings */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-foreground">
            <Award className="w-5 h-5 text-primary" />
            Aparición en Rankings ({entity.rankingEntries.length})
          </h2>

          {entity.rankingEntries.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border rounded-2xl text-muted text-sm">
              Esta entidad aún no está clasificada en ningún ranking.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {entity.rankingEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-6 bg-card border border-border rounded-2xl hover:border-primary/30 transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold text-primary px-2 py-0.5 bg-primary/10 border border-primary/20 rounded-full w-fit">
                      {entry.ranking.category.name}
                    </span>
                    <Link
                      href={`/ranking/${entry.ranking.slug}`}
                      className="font-bold text-lg text-foreground hover:text-primary transition-colors hover:underline decoration-primary/20 underline-offset-4"
                    >
                      {entry.ranking.title}
                    </Link>
                    <p className="text-xs text-muted">
                      Puntuación obtenida:{' '}
                      <span className="font-semibold text-foreground">
                        {entry.score.toLocaleString('es-ES')}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4.5 border-t md:border-t-0 pt-4 md:pt-0 border-border justify-between md:justify-end">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-muted">Posición</span>
                      <span className="text-2xl font-extrabold text-foreground">
                        #{entry.position}
                      </span>
                    </div>

                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-muted">Variación</span>
                      <VariationBadge value={entry.variation} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Posiciones Históricas (Simuladas en base al historial del seed/variaciones) */}
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-foreground">
            <History className="w-5 h-5 text-accent" />
            Evolución Histórica
          </h2>

          <EntityHistoryChart rankingEntries={entity.rankingEntries} />
        </div>

        {/* Enlaces de Afiliación Contextuales */}
        {affiliateLinks.length > 0 && (
          <div className="glass-panel p-6 rounded-2xl border border-border/40 flex flex-col gap-4 bg-muted-background/5 mt-4 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex flex-col gap-0.5 border-b border-border/30 pb-2">
              <span className="text-[9px] font-extrabold text-muted uppercase tracking-wider opacity-60">
                Enlaces del Colaborador
              </span>
              <h4 className="text-sm font-bold text-foreground">
                Recursos y Servicios Útiles
              </h4>
            </div>

            <div className="flex flex-col gap-2">
              {affiliateLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-muted-background/30 hover:bg-primary/5 border border-border/60 hover:border-primary/20 rounded-xl flex items-center justify-between transition-all duration-200 group"
                >
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                      {link.label}
                    </span>
                    <span className="text-[9px] font-semibold text-muted tracking-wider uppercase mt-0.5">
                      {link.service}
                    </span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              ))}
            </div>
          </div>
        )}

      </section>
    </div>
  );
}

// Componente Badge de Variación reutilizado localmente
function VariationBadge({ value }: { value: number }) {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-bold text-success bg-success/10 rounded-full border border-success/20">
        <TrendingUp className="w-3 h-3" />
        +{value}
      </span>
    );
  }

  if (value < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-bold text-danger bg-danger/10 rounded-full border border-danger/20">
        <TrendingDown className="w-3 h-3" />
        {value}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-semibold text-muted bg-muted-background rounded-full border border-border">
      <Minus className="w-3 h-3" />
      0
    </span>
  );
}
