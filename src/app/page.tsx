import Link from 'next/link';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import SearchBar from '@/components/SearchBar';
import { Sparkles, Clock, Globe, ArrowRight, Eye, Tag, AlertCircle, Star } from 'lucide-react';

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const selectedCategorySlug = params.category;

  let categories: any[] = [];
  let popularRankings: any[] = [];
  let recentRankings: any[] = [];
  let favoriteRankings: any[] = [];
  let errorState = false;
  let isLoggedIn = false;

  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('user_session');
    isLoggedIn = !!sessionCookie?.value;

    if (isLoggedIn) {
      try {
        const userData = JSON.parse(sessionCookie!.value);
        const favs = await prisma.favorite.findMany({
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
        favoriteRankings = favs.map((f) => f.ranking);
      } catch (e) {
        console.error('Error al parsear favoritos:', e);
      }
    }

    // Obtener categorías para el filtro
    categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    // Si hay una categoría seleccionada, obtenemos los rankings de esa categoría
    if (selectedCategorySlug) {
      recentRankings = await prisma.ranking.findMany({
        where: {
          category: {
            slug: selectedCategorySlug,
          },
        },
        include: {
          category: true,
          _count: {
            select: { entries: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } else {
      // Rankings populares (por vistas e isPopular)
      popularRankings = await prisma.ranking.findMany({
        where: { isPopular: true },
        include: {
          category: true,
          _count: {
            select: { entries: true },
          },
        },
        orderBy: {
          views: 'desc',
        },
        take: 6,
      });

      // Rankings recientes (por fecha)
      recentRankings = await prisma.ranking.findMany({
        include: {
          category: true,
          _count: {
            select: { entries: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 6,
      });
    }
  } catch (error) {
    console.error('Error al cargar datos en la Home:', error);
    errorState = true;
  }

  const activeCategoryName = categories.find((c) => c.slug === selectedCategorySlug)?.name;

  return (
    <div className="flex flex-col gap-16 md:gap-24 relative overflow-hidden">
      {/* Esferas decorativas flotantes para un diseño premium y no genérico */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-primary/10 blur-[130px] pointer-events-none -z-10 animate-float-slow" />
      <div className="absolute top-1/2 right-10 w-80 h-80 rounded-full bg-accent-cyan/10 blur-[120px] pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '-5s' }} />

      {/* 1. Hero Section */}
      <section className="text-center max-w-4xl mx-auto flex flex-col gap-6 items-center pt-8 md:pt-16">
        <div 
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-semibold text-primary animate-pulse opacity-0 animate-fade-in-up"
          style={{ animationDelay: '0.1s' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>MVP Rankings Automáticos</span>
        </div>
        
        <h1 
          className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight md:leading-none gradient-title opacity-0 animate-fade-in-up"
          style={{ animationDelay: '0.2s' }}
        >
          Compara el Mundo con Rankings Objetivos
        </h1>
        
        <p 
          className="text-lg md:text-xl text-muted leading-relaxed max-w-2xl opacity-0 animate-fade-in-up"
          style={{ animationDelay: '0.3s' }}
        >
          Datos estructurados y comparativas en tiempo real de países, ciudades y universidades basadas en indicadores reales.
        </p>

        {/* Buscador Autocomplete */}
        <div 
          className="w-full mt-4 opacity-0 animate-fade-in-up relative z-30"
          style={{ animationDelay: '0.4s' }}
        >
          <SearchBar />
        </div>
      </section>

      {/* Control de error base de datos */}
      {errorState ? (
        <div className="p-6 bg-danger/10 border border-danger/20 rounded-2xl max-w-2xl mx-auto flex items-start gap-4 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          <AlertCircle className="w-6 h-6 text-danger shrink-0 mt-0.5" />
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-foreground">Error de Conexión a la Base de Datos</h3>
            <p className="text-sm text-muted">
              No se pudo conectar a la base de datos PostgreSQL. Asegúrate de levantar el contenedor Docker ejecutando 
              <code className="px-1.5 py-0.5 bg-muted-background border border-border rounded font-mono text-xs mx-1">docker compose up -d</code> 
              y sembrar los datos con 
              <code className="px-1.5 py-0.5 bg-muted-background border border-border rounded font-mono text-xs mx-1">npx prisma db push</code> y luego
              <code className="px-1.5 py-0.5 bg-muted-background border border-border rounded font-mono text-xs mx-1">npx prisma db seed</code>.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* 2. Categorías */}
          <section className="flex flex-col gap-6 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                Explorar por Categoría
              </h2>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/"
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-all duration-200 ${
                  !selectedCategorySlug
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border hover:border-muted hover:bg-muted-background'
                }`}
              >
                Todos
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/?category=${cat.slug}`}
                  className={`px-4 py-2 text-sm font-semibold rounded-full border transition-all duration-200 ${
                    selectedCategorySlug === cat.slug
                      ? 'bg-primary text-white border-primary shadow-md'
                      : 'bg-card text-foreground border-border hover:border-muted hover:bg-muted-background'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </section>

          {/* Favoritos Guardados en la BD (Ventaja Exclusiva) */}
          {isLoggedIn && favoriteRankings.length > 0 && (
            <section className="flex flex-col gap-6 animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                  Tus Rankings Guardados
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteRankings.map((ranking) => (
                  <RankingCard key={ranking.id} ranking={ranking} />
                ))}
              </div>
            </section>
          )}

          {/* 3. Listados de Rankings */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
            
            {/* Si hay categoría seleccionada, mostramos una sola lista con los rankings de esa categoría */}
            {selectedCategorySlug ? (
              <div className="lg:col-span-2 flex flex-col gap-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" />
                  Rankings en &quot;{activeCategoryName}&quot;
                </h2>
                
                {recentRankings.length === 0 ? (
                  <div className="text-center py-16 bg-card border border-border rounded-2xl text-muted">
                    No hay rankings disponibles en esta categoría todavía.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {recentRankings.map((ranking) => (
                      <RankingCard key={ranking.id} ranking={ranking} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Rankings Populares */}
                <div className="flex flex-col gap-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-accent" />
                    Rankings Populares
                  </h2>
                  <div className="flex flex-col gap-4">
                    {popularRankings.map((ranking) => (
                      <RankingCard key={ranking.id} ranking={ranking} showViews />
                    ))}
                  </div>
                </div>

                {/* Rankings Recientes */}
                <div className="flex flex-col gap-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Recientes
                  </h2>
                  <div className="flex flex-col gap-4">
                    {recentRankings.map((ranking) => (
                      <RankingCard key={ranking.id} ranking={ranking} />
                    ))}
                  </div>
                </div>
              </>
            )}

          </section>
        </>
      )}
    </div>
  );
}

// Componente Tarjeta de Ranking
function RankingCard({ ranking, showViews = false }: { ranking: any; showViews?: boolean }) {
  return (
    <Link
      href={`/ranking/${ranking.slug}`}
      className="group flex flex-col justify-between p-6 rounded-2xl glass-panel glow-card relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-2.5 h-full bg-gradient-to-b from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-primary px-2.5 py-0.5 bg-primary/10 border border-primary/20 rounded-full">
            {ranking.category.name}
          </span>
          {showViews && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Eye className="w-3.5 h-3.5" />
              {ranking.views.toLocaleString()} vistas
            </span>
          )}
        </div>
        
        <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {ranking.title}
        </h3>
        
        <p className="text-sm text-muted line-clamp-2 leading-relaxed">
          {ranking.description}
        </p>
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <span className="text-xs font-medium text-muted">
          {ranking._count.entries} entidades rankeadas
        </span>
        <span className="flex items-center gap-1 text-xs font-bold text-primary group-hover:gap-2 transition-all">
          Ver ranking
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
}
