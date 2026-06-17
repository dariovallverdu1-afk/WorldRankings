import Link from 'next/link';
import prisma from '@/lib/prisma';
import CompareInterface from '@/components/CompareInterface';
import { Scale, Award, Crown, MapPin, Info, ArrowLeft, Star, ArrowUpRight, CheckCircle2, ChevronRight } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Comparador de Entidades - Tabla Comparativa | AutoRank',
  description: 'Compara ciudades, países o universidades en base a sus puntuaciones y puestos en los rankings internacionales oficiales.',
};

interface PageProps {
  searchParams: Promise<{ a?: string; b?: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const slugA = params.a;
  const slugB = params.b;

  let entityA: any = null;
  let entityB: any = null;
  let errorMsg: string | null = null;

  try {
    if (slugA && slugB) {
      // Cargar Entidad A con sus rankings
      entityA = await prisma.entity.findUnique({
        where: { slug: slugA },
        include: {
          rankingEntries: {
            include: {
              ranking: {
                include: {
                  category: true,
                },
              },
            },
            orderBy: {
              ranking: {
                title: 'asc',
              },
            },
          },
        },
      });

      // Cargar Entidad B con sus rankings
      entityB = await prisma.entity.findUnique({
        where: { slug: slugB },
        include: {
          rankingEntries: {
            include: {
              ranking: {
                include: {
                  category: true,
                },
              },
            },
            orderBy: {
              ranking: {
                title: 'asc',
              },
            },
          },
        },
      });

      if (!entityA || !entityB) {
        errorMsg = 'Una o ambas entidades seleccionadas no existen en la base de datos.';
      }
    }
  } catch (error) {
    console.error('Error al realizar comparación:', error);
    errorMsg = 'Ocurrió un error al intentar consultar los datos de comparación.';
  }

  // Lógica de cruce si ambas entidades son válidas
  let overlapping: any[] = [];
  let uniqueA: any[] = [];
  let uniqueB: any[] = [];
  let statsA = { count: 0, best: '-', avg: '-' };
  let statsB = { count: 0, best: '-', avg: '-' };
  let winsA = 0;
  let winsB = 0;
  let ties = 0;

  if (entityA && entityB) {
    // Estadísticas básicas A
    statsA.count = entityA.rankingEntries.length;
    if (statsA.count > 0) {
      const positions = entityA.rankingEntries.map((e: any) => e.position);
      statsA.best = `#${Math.min(...positions)}`;
      statsA.avg = `#${(positions.reduce((acc: number, cur: number) => acc + cur, 0) / statsA.count).toFixed(1)}`;
    }

    // Estadísticas básicas B
    statsB.count = entityB.rankingEntries.length;
    if (statsB.count > 0) {
      const positions = entityB.rankingEntries.map((e: any) => e.position);
      statsB.best = `#${Math.min(...positions)}`;
      statsB.avg = `#${(positions.reduce((acc: number, cur: number) => acc + cur, 0) / statsB.count).toFixed(1)}`;
    }

    // Cruce de rankings comunes
    const mapA = new Map(entityA.rankingEntries.map((e: any) => [e.rankingId, e]));
    
    entityB.rankingEntries.forEach((entryB: any) => {
      const entryA: any = mapA.get(entryB.rankingId);
      if (entryA) {
        let winner: 'a' | 'b' | 'tie' = 'tie';
        if (entryA.position < entryB.position) {
          winner = 'a';
          winsA++;
        } else if (entryB.position < entryA.position) {
          winner = 'b';
          winsB++;
        } else {
          ties++;
        }

        overlapping.push({
          id: entryB.rankingId,
          title: entryB.ranking.title,
          slug: entryB.ranking.slug,
          categoryName: entryB.ranking.category.name,
          entryA,
          entryB,
          winner,
        });
      }
    });

    const overlappingIds = new Set(overlapping.map(o => o.id));
    uniqueA = entityA.rankingEntries.filter((e: any) => !overlappingIds.has(e.rankingId));
    uniqueB = entityB.rankingEntries.filter((e: any) => !overlappingIds.has(e.rankingId));
  }

  const getReadableType = (type: string) => {
    switch (type) {
      case 'pais': return 'País';
      case 'ciudad': return 'Ciudad';
      case 'universidad': return 'Universidad';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col gap-10 relative overflow-hidden pb-12">
      {/* Luces decorativas flotantes */}
      <div className="absolute top-10 left-1/3 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10 animate-float-slow" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 rounded-full bg-accent/5 blur-[100px] pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '-8s' }} />

      {/* Cabecera */}
      <div className="flex flex-col gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Volver al Inicio
          </Link>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground mt-2">
          Comparador <span className="gradient-title">Objetivo</span>
        </h1>
        <p className="text-sm md:text-base text-muted max-w-xl">
          Cruza datos y posiciones en tiempo real de dos elementos de la base de datos para ver cuál tiene mejor rendimiento.
        </p>
      </div>

      {/* Sección Selectora */}
      <div className="opacity-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <CompareInterface initialEntityA={entityA} initialEntityB={entityB} />
      </div>

      {/* Mostrar error si aplica */}
      {errorMsg && (
        <div className="p-6 bg-danger/10 border border-danger/20 rounded-3xl flex items-start gap-4 max-w-2xl mx-auto opacity-0 animate-fade-in-up">
          <Info className="w-6 h-6 text-danger shrink-0 mt-0.5" />
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-foreground">Error de Comparación</h3>
            <p className="text-sm text-muted">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Resultados de Comparación */}
      {entityA && entityB && !errorMsg && (
        <div className="flex flex-col gap-10">
          
          {/* Tarjetas de Entidades Lado a Lado */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Tarjeta Entidad A */}
            <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between border-t-4 border-t-primary border-x border-b border-border/40 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary px-3 py-1 bg-primary/10 border border-primary/20 rounded-full capitalize">
                    {getReadableType(entityA.type)}
                  </span>
                  {winsA > winsB && (
                    <span className="text-xs font-bold text-success flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 fill-success text-success" />
                      Líder de Comparación
                    </span>
                  )}
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">{entityA.name}</h2>
                <p className="text-sm text-muted leading-relaxed min-h-[60px]">
                  {entityA.description || 'Sin descripción detallada.'}
                </p>
              </div>

              {/* Estadísticas rápidas A */}
              <div className="grid grid-cols-3 gap-4 border-t border-border/50 pt-5 mt-6 text-center">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Apariciones</span>
                  <span className="text-xl font-extrabold text-foreground mt-1">{statsA.count}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Mejor Puesto</span>
                  <span className="text-xl font-extrabold text-foreground mt-1 text-primary">{statsA.best}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Puesto Medio</span>
                  <span className="text-xl font-extrabold text-foreground mt-1">{statsA.avg}</span>
                </div>
              </div>
            </div>

            {/* Tarjeta Entidad B */}
            <div className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between border-t-4 border-t-accent border-x border-b border-border/40 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-accent px-3 py-1 bg-accent/10 border border-accent/20 rounded-full capitalize">
                    {getReadableType(entityB.type)}
                  </span>
                  {winsB > winsA && (
                    <span className="text-xs font-bold text-success flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 fill-success text-success" />
                      Líder de Comparación
                    </span>
                  )}
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-foreground">{entityB.name}</h2>
                <p className="text-sm text-muted leading-relaxed min-h-[60px]">
                  {entityB.description || 'Sin descripción detallada.'}
                </p>
              </div>

              {/* Estadísticas rápidas B */}
              <div className="grid grid-cols-3 gap-4 border-t border-border/50 pt-5 mt-6 text-center">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Apariciones</span>
                  <span className="text-xl font-extrabold text-foreground mt-1">{statsB.count}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Mejor Puesto</span>
                  <span className="text-xl font-extrabold text-foreground mt-1 text-accent">{statsB.best}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Puesto Medio</span>
                  <span className="text-xl font-extrabold text-foreground mt-1">{statsB.avg}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Advertencia si son de tipos distintos */}
          {entityA.type !== entityB.type && (
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-start gap-3 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-muted leading-relaxed">
                <strong>Nota:</strong> Has seleccionado entidades de distinto tipo (un/a <strong>{getReadableType(entityA.type)}</strong> y un/a <strong>{getReadableType(entityB.type)}</strong>). Es posible que no aparezcan en los mismos rankings, pero puedes examinar sus posiciones individuales abajo.
              </p>
            </div>
          )}

          {/* Rankings Coincidentes (Cruces Directos) */}
          <section className="flex flex-col gap-6 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Comparativa Directa de Rankings Coincidentes ({overlapping.length})
            </h3>

            {overlapping.length === 0 ? (
              <div className="text-center py-16 bg-card border border-border rounded-2xl text-muted text-sm">
                No coinciden en ningún ranking. Esto ocurre si pertenecen a categorías distintas o si no han sido clasificados en los mismos estudios.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted-background/40">
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted">Ranking</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted">Categoría</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted text-center">{entityA.name}</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted text-center">{entityB.name}</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted text-center">Diferencia</th>
                      <th className="p-4 text-xs font-bold uppercase tracking-wider text-muted">Líder</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {overlapping.map((row) => {
                      const diff = Math.abs(row.entryA.position - row.entryB.position);
                      
                      return (
                        <tr key={row.id} className="hover:bg-muted-background/30 transition-colors">
                          <td className="p-4">
                            <Link href={`/ranking/${row.slug}`} className="font-bold text-sm text-foreground hover:text-primary hover:underline flex items-center gap-1 group">
                              {row.title}
                              <ArrowUpRight className="w-3.5 h-3.5 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Link>
                          </td>
                          <td className="p-4">
                            <span className="text-xs font-semibold text-muted bg-muted-background px-2.5 py-0.5 rounded-full border border-border/80">
                              {row.categoryName}
                            </span>
                          </td>
                          {/* Puesto A */}
                          <td className="p-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className={`text-base font-extrabold ${row.winner === 'a' ? 'text-primary' : 'text-foreground'}`}>
                                #{row.entryA.position}
                              </span>
                              <span className="text-[10px] text-muted font-medium">({row.entryA.score.toLocaleString('es-ES')} pts)</span>
                            </div>
                          </td>
                          {/* Puesto B */}
                          <td className="p-4 text-center">
                            <div className="flex flex-col items-center">
                              <span className={`text-base font-extrabold ${row.winner === 'b' ? 'text-accent' : 'text-foreground'}`}>
                                #{row.entryB.position}
                              </span>
                              <span className="text-[10px] text-muted font-medium">({row.entryB.score.toLocaleString('es-ES')} pts)</span>
                            </div>
                          </td>
                          {/* Diferencia */}
                          <td className="p-4 text-center text-sm font-bold text-foreground">
                            {diff === 0 ? 'Empate' : `${diff} puestos`}
                          </td>
                          {/* Ganador */}
                          <td className="p-4">
                            {row.winner === 'a' ? (
                              <div className="flex items-center gap-1 text-xs font-bold text-primary">
                                <Crown className="w-3.5 h-3.5 fill-primary text-primary" />
                                {entityA.name}
                              </div>
                            ) : row.winner === 'b' ? (
                              <div className="flex items-center gap-1 text-xs font-bold text-accent">
                                <Crown className="w-3.5 h-3.5 fill-accent text-accent" />
                                {entityB.name}
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-muted">Ninguno (Empate)</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Rankings Únicos de Cada Uno */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            
            {/* Únicos A */}
            <div className="flex flex-col gap-4">
              <h4 className="text-lg font-bold text-foreground flex items-center gap-2 border-b border-border/50 pb-2">
                <ChevronRight className="w-4 h-4 text-primary" />
                Rankings exclusivos de {entityA.name} ({uniqueA.length})
              </h4>
              
              {uniqueA.length === 0 ? (
                <p className="text-xs text-muted italic">Aparece en todos los rankings en los que está {entityB.name}.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {uniqueA.map((entry: any) => (
                    <div key={entry.id} className="p-4 bg-card border border-border rounded-2xl flex items-center justify-between text-sm">
                      <Link href={`/ranking/${entry.ranking.slug}`} className="font-bold text-foreground hover:text-primary hover:underline">
                        {entry.ranking.title}
                      </Link>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted">Puesto</span>
                        <span className="font-extrabold text-primary">#{entry.position}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Únicos B */}
            <div className="flex flex-col gap-4">
              <h4 className="text-lg font-bold text-foreground flex items-center gap-2 border-b border-border/50 pb-2">
                <ChevronRight className="w-4 h-4 text-accent" />
                Rankings exclusivos de {entityB.name} ({uniqueB.length})
              </h4>
              
              {uniqueB.length === 0 ? (
                <p className="text-xs text-muted italic">Aparece en todos los rankings en los que está {entityA.name}.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {uniqueB.map((entry: any) => (
                    <div key={entry.id} className="p-4 bg-card border border-border rounded-2xl flex items-center justify-between text-sm">
                      <Link href={`/ranking/${entry.ranking.slug}`} className="font-bold text-foreground hover:text-accent hover:underline">
                        {entry.ranking.title}
                      </Link>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted">Puesto</span>
                        <span className="font-extrabold text-accent">#{entry.position}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* Estado Vacío / Bienvenida al comparador */}
      {(!slugA || !slugB) && !errorMsg && (
        <div className="glass-panel p-8 rounded-3xl max-w-2xl mx-auto text-center flex flex-col items-center gap-4 border border-border/40 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="p-4 bg-primary/10 border border-primary/20 text-primary rounded-full">
            <Scale className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-foreground">Comienza una comparación</h3>
          <p className="text-sm text-muted leading-relaxed max-w-md">
            Selecciona dos entidades (países, ciudades o universidades) arriba en los campos correspondientes y presiona **&quot;Comparar Ahora&quot;** para visualizar el cruce directo.
          </p>
          <div className="w-full border-t border-border/60 my-2" />
          <div className="flex flex-col gap-2 w-full text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted">Ejemplos de Comparación Directa:</h4>
            <div className="flex flex-wrap gap-2 mt-1">
              <Link href="/comparar?a=espana&b=japon" className="px-3 py-1.5 bg-muted-background text-xs font-semibold text-foreground border border-border hover:border-primary hover:text-primary rounded-xl transition-all">
                España vs Japón (Países)
              </Link>
              <Link href="/comparar?a=madrid&b=barcelona" className="px-3 py-1.5 bg-muted-background text-xs font-semibold text-foreground border border-border hover:border-primary hover:text-primary rounded-xl transition-all">
                Madrid vs Barcelona (Ciudades)
              </Link>
              <Link href="/comparar?a=mit&b=universidad-de-harvard" className="px-3 py-1.5 bg-muted-background text-xs font-semibold text-foreground border border-border hover:border-primary hover:text-primary rounded-xl transition-all">
                MIT vs Harvard (Universidades)
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
