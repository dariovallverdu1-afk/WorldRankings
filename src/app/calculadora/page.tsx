'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Scale, Heart, ShieldAlert, DollarSign, Wind, Bus, Loader2, ArrowLeft, ArrowUpRight, Globe, MapPin, Sliders, RefreshCw, Zap } from 'lucide-react';

interface EntityData {
  id: number;
  name: string;
  slug: string;
  type: string;
  seguridad: number;
  salario: number;
  aire: number;
  transporte: number;
  sanidad: number;
}

export default function Page() {
  const [entities, setEntities] = useState<EntityData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pesos para la calculadora
  const [weights, setWeights] = useState({
    seguridad: 50,
    salario: 50,
    aire: 50,
    transporte: 50,
    sanidad: 50
  });

  // Filtros
  const [filterType, setFilterType] = useState<'todos' | 'pais' | 'ciudad'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Cargar datos al montar
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/calculator-data');
        if (response.ok) {
          const data = await response.json();
          setEntities(data);
        } else {
          setError('No se pudieron cargar los datos de la calculadora.');
        }
      } catch (err) {
        setError('Error al conectar con el servidor.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Manejar cambio en sliders
  const handleSliderChange = (factor: keyof typeof weights, value: number) => {
    setWeights((prev) => ({ ...prev, [factor]: value }));
  };

  // Ajustar presets predefinidos
  const applyPreset = (presetName: 'equilibrado' | 'economico' | 'bienestar' | 'familiar') => {
    switch (presetName) {
      case 'equilibrado':
        setWeights({ seguridad: 50, salario: 50, aire: 50, transporte: 50, sanidad: 50 });
        break;
      case 'economico':
        setWeights({ seguridad: 20, salario: 100, aire: 20, transporte: 40, sanidad: 30 });
        break;
      case 'bienestar':
        setWeights({ seguridad: 60, salario: 20, aire: 90, transporte: 50, sanidad: 100 });
        break;
      case 'familiar':
        setWeights({ seguridad: 100, salario: 60, aire: 50, transporte: 40, sanidad: 80 });
        break;
    }
  };

  // Resetear todo
  const handleReset = () => {
    setWeights({ seguridad: 50, salario: 50, aire: 50, transporte: 50, sanidad: 50 });
    setSearchQuery('');
    setFilterType('todos');
  };

  // Calcular puntuación calculada y ordenar
  const calculateLeaderboard = () => {
    const sumWeights = weights.seguridad + weights.salario + weights.aire + weights.transporte + weights.sanidad;
    
    const calculated = entities.map((item) => {
      let finalScore = 50.0;
      if (sumWeights > 0) {
        const weightedSum =
          item.seguridad * weights.seguridad +
          item.salario * weights.salario +
          item.aire * weights.aire +
          item.transporte * weights.transporte +
          item.sanidad * weights.sanidad;
        finalScore = weightedSum / sumWeights;
      } else {
        // Si todos los pesos son 0, peso equitativo
        finalScore = (item.seguridad + item.salario + item.aire + item.transporte + item.sanidad) / 5;
      }
      return {
        ...item,
        finalScore: Math.round(finalScore * 10) / 10
      };
    });

    // Ordenar descendente por score final
    return calculated.sort((a, b) => b.finalScore - a.finalScore);
  };

  const sortedLeaderboard = calculateLeaderboard();

  // Filtrar resultados por búsqueda y tipo de entidad
  const filteredLeaderboard = sortedLeaderboard.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'todos' ? true : item.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex flex-col gap-10 relative overflow-hidden pb-12">
      {/* Esferas decorativas de luz de fondo */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10 animate-float-slow" />
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-accent/5 blur-[100px] pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '-10s' }} />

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
          Calculadora de <span className="gradient-title">Calidad de Vida</span>
        </h1>
        <p className="text-sm md:text-base text-muted max-w-2xl">
          Ajusta los controles deslizantes según lo que más te importe a la hora de vivir. El ranking se recalculará en tiempo real ordenando los lugares según tus gustos.
        </p>
      </div>

      {isLoading ? (
        <div className="py-24 text-center flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-sm text-muted font-semibold">Cargando datos estadísticos...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-danger/10 border border-danger/20 rounded-3xl flex items-start gap-4 max-w-2xl mx-auto">
          <ShieldAlert className="w-6 h-6 text-danger shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-foreground">Error al cargar datos</h3>
            <p className="text-sm text-muted mt-1">{error}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Panel de Controles Sliders (Izquierda/Col-span-1) */}
          <div className="lg:col-span-1 flex flex-col gap-6 sticky top-20 z-10">
            <div className="glass-panel p-6 rounded-3xl border border-border/40 flex flex-col gap-6 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-border/50 pb-4">
                <h2 className="font-extrabold text-lg flex items-center gap-2 text-foreground">
                  <Sliders className="w-4.5 h-4.5 text-primary" />
                  Prioridades
                </h2>
                <button
                  onClick={handleReset}
                  className="p-1.5 text-muted hover:text-foreground rounded-lg hover:bg-muted-background transition-colors cursor-pointer"
                  title="Restablecer valores"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Sliders */}
              <div className="flex flex-col gap-5">
                
                {/* Seguridad */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-primary" />
                      Seguridad y Crimen Bajo
                    </span>
                    <span className="px-2 py-0.5 bg-primary/10 rounded-md text-primary font-extrabold">
                      {weights.seguridad}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={weights.seguridad}
                    onChange={(e) => handleSliderChange('seguridad', parseInt(e.target.value))}
                    className="w-full accent-primary h-1.5 bg-muted-background rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Salario */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-accent" />
                      Salario y Poder Adquisitivo
                    </span>
                    <span className="px-2 py-0.5 bg-accent/10 rounded-md text-accent font-extrabold">
                      {weights.salario}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={weights.salario}
                    onChange={(e) => handleSliderChange('salario', parseInt(e.target.value))}
                    className="w-full accent-accent h-1.5 bg-muted-background rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Calidad del Aire */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Wind className="w-4 h-4 text-emerald-500" />
                      Aire Limpio y Sostenibilidad
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-500/10 rounded-md text-emerald-500 font-extrabold">
                      {weights.aire}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={weights.aire}
                    onChange={(e) => handleSliderChange('aire', parseInt(e.target.value))}
                    className="w-full accent-emerald-500 h-1.5 bg-muted-background rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Transporte */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Bus className="w-4 h-4 text-cyan-500" />
                      Transporte y Conectividad
                    </span>
                    <span className="px-2 py-0.5 bg-cyan-500/10 rounded-md text-cyan-500 font-extrabold">
                      {weights.transporte}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={weights.transporte}
                    onChange={(e) => handleSliderChange('transporte', parseInt(e.target.value))}
                    className="w-full accent-cyan-500 h-1.5 bg-muted-background rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                {/* Sanidad */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-bold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-danger" />
                      Sanidad y Esperanza de Vida
                    </span>
                    <span className="px-2 py-0.5 bg-danger/10 rounded-md text-danger font-extrabold">
                      {weights.sanidad}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={weights.sanidad}
                    onChange={(e) => handleSliderChange('sanidad', parseInt(e.target.value))}
                    className="w-full accent-danger h-1.5 bg-muted-background rounded-lg appearance-none cursor-pointer"
                  />
                </div>

              </div>

              {/* Presets Rápidos */}
              <div className="border-t border-border/50 pt-5 mt-2 flex flex-col gap-3">
                <span className="text-[10px] font-extrabold text-muted uppercase tracking-wider flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  Plantillas Rápidas
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => applyPreset('equilibrado')}
                    className="px-2.5 py-1.5 rounded-xl border border-border text-xs font-bold bg-muted-background/30 text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer text-center"
                  >
                    Equilibrado
                  </button>
                  <button
                    onClick={() => applyPreset('economico')}
                    className="px-2.5 py-1.5 rounded-xl border border-border text-xs font-bold bg-muted-background/30 text-foreground hover:border-accent hover:text-accent transition-colors cursor-pointer text-center"
                  >
                    Perfil Económico
                  </button>
                  <button
                    onClick={() => applyPreset('bienestar')}
                    className="px-2.5 py-1.5 rounded-xl border border-border text-xs font-bold bg-muted-background/30 text-foreground hover:border-emerald-500 hover:text-emerald-500 transition-colors cursor-pointer text-center"
                  >
                    Salud y Clima
                  </button>
                  <button
                    onClick={() => applyPreset('familiar')}
                    className="px-2.5 py-1.5 rounded-xl border border-border text-xs font-bold bg-muted-background/30 text-foreground hover:border-danger hover:text-danger transition-colors cursor-pointer text-center"
                  >
                    Familiar/Seguridad
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Leaderboard Reactivo (Derecha/Col-span-2) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Controles de Búsqueda y Filtros de Categoría */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-4 rounded-3xl border border-border shadow-sm">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar lugar..."
                className="w-full sm:flex-1 px-4 py-2.5 bg-muted-background/40 text-foreground border border-border rounded-2xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium text-sm"
              />
              
              <div className="flex gap-1 bg-muted-background/40 p-1 rounded-2xl border border-border">
                {(['todos', 'pais', 'ciudad'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer capitalize ${
                      filterType === type
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {type === 'todos' ? 'Todos' : type === 'pais' ? 'Países' : 'Ciudades'}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista Leaderboard */}
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-bold text-muted uppercase tracking-wider">
                  Resultados ordenados ({filteredLeaderboard.length})
                </span>
                <span className="text-xs font-bold text-muted uppercase tracking-wider">
                  Puntuación
                </span>
              </div>

              {filteredLeaderboard.length === 0 ? (
                <div className="text-center py-20 bg-card border border-border rounded-3xl text-muted text-sm flex flex-col items-center gap-2">
                  <span>No se encontraron resultados para los filtros indicados.</span>
                  <button onClick={handleReset} className="text-xs font-bold text-primary hover:underline cursor-pointer">
                    Restablecer calculadora
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5">
                  {filteredLeaderboard.map((item, index) => {
                    const position = index + 1;
                    
                    return (
                      <div
                        key={item.id}
                        className="p-5 bg-card border border-border rounded-3xl hover:border-primary/30 transition-all duration-300 flex flex-col gap-4 shadow-sm relative overflow-hidden group"
                      >
                        {/* Indicador de posición neón */}
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="flex items-center justify-between gap-4">
                          
                          {/* Información e Icono de Entidad */}
                          <div className="flex items-center gap-3">
                            <span className="text-base font-extrabold text-muted w-6 text-center group-hover:text-primary transition-colors">
                              #{position}
                            </span>
                            <div className={`p-2 rounded-2xl ${item.type === 'pais' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'} border border-border`}>
                              {item.type === 'pais' ? <Globe className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                            </div>
                            <div className="flex flex-col text-left">
                              <Link
                                href={`/${item.type}/${item.slug}`}
                                className="font-extrabold text-lg text-foreground hover:text-primary transition-colors flex items-center gap-1 group/link"
                              >
                                {item.name}
                                <ArrowUpRight className="w-4 h-4 text-muted opacity-0 group-hover/link:opacity-100 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-all" />
                              </Link>
                              <span className="text-[10px] font-bold text-muted uppercase tracking-wider capitalize mt-0.5">
                                {item.type === 'pais' ? 'País' : 'Ciudad'}
                              </span>
                            </div>
                          </div>

                          {/* Puntuación Personalizada Grande */}
                          <div className="text-right flex flex-col justify-center">
                            <span className="text-2xl font-extrabold text-foreground bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:opacity-90 transition-opacity">
                              {item.finalScore.toFixed(1)}
                            </span>
                            <span className="text-[8px] font-extrabold text-muted uppercase tracking-wider mt-0.5">
                              Índice Personal
                            </span>
                          </div>

                        </div>

                        {/* Barra de progreso de la puntuación calculada */}
                        <div className="w-full bg-muted-background rounded-full h-2 overflow-hidden border border-border/40">
                          <div
                            className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-500"
                            style={{ width: `${item.finalScore}%` }}
                          />
                        </div>

                        {/* Ficha técnica colapsada (Detalles de los factores) */}
                        <div className="grid grid-cols-5 gap-2 border-t border-border/50 pt-3.5 mt-1 text-center text-[10px] font-bold text-muted">
                          <div className="flex flex-col">
                            <span>Seguridad</span>
                            <span className="text-foreground font-extrabold mt-0.5">{item.seguridad}%</span>
                          </div>
                          <div className="flex flex-col">
                            <span>Salario</span>
                            <span className="text-foreground font-extrabold mt-0.5">{item.salario}%</span>
                          </div>
                          <div className="flex flex-col">
                            <span>Aire</span>
                            <span className="text-foreground font-extrabold mt-0.5">{item.aire}%</span>
                          </div>
                          <div className="flex flex-col">
                            <span>Transporte</span>
                            <span className="text-foreground font-extrabold mt-0.5">{item.transporte}%</span>
                          </div>
                          <div className="flex flex-col">
                            <span>Sanidad</span>
                            <span className="text-foreground font-extrabold mt-0.5">{item.sanidad}%</span>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
