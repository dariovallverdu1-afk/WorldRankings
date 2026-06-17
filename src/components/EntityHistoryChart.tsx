'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { History, TrendingUp, TrendingDown, Minus, Layers } from 'lucide-react';

interface Category {
  name: string;
}

interface Ranking {
  id: number;
  title: string;
  slug: string;
  category: Category;
}

interface RankingEntry {
  id: number;
  rankingId: number;
  score: number;
  position: number;
  variation: number;
  ranking: Ranking;
}

interface EntityHistoryChartProps {
  rankingEntries: RankingEntry[];
}

export default function EntityHistoryChart({ rankingEntries }: EntityHistoryChartProps) {
  const [isMounted, setIsMounted] = useState(false);
  // Inicializar con el ID del primer ranking en el que aparece la entidad
  const [selectedRankingId, setSelectedRankingId] = useState<number>(
    rankingEntries[0]?.rankingId || 0
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-6 shadow-sm min-h-[320px] items-center justify-center text-xs text-muted">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Cargando evolución histórica...</span>
      </div>
    );
  }

  if (rankingEntries.length === 0) {
    return (
      <div className="text-center py-16 bg-card border border-border rounded-2xl text-muted text-sm">
        Sin datos de evolución disponibles.
      </div>
    );
  }

  // Encontrar el registro seleccionado
  const selectedEntry = rankingEntries.find((e) => e.rankingId === selectedRankingId) || rankingEntries[0];

  const currentPos = selectedEntry.position;
  const variation = selectedEntry.variation;

  // Simulación de los 3 puntos de datos históricos (Hace 6m, Hace 3m, Actual)
  // Nota: Si variation > 0, significa que la posición ha mejorado (ej: era #9 y ahora es #5),
  // por lo que hace 6 meses la posición numérica era mayor (peor puesto).
  const t1 = Math.max(1, currentPos + variation * 2);
  const t2 = Math.max(1, currentPos + variation);
  const t3 = currentPos;

  const chartData = [
    { name: 'Hace 6 meses', puesto: t1 },
    { name: 'Hace 3 meses', puesto: t2 },
    { name: 'Actual', puesto: t3 },
  ];

  // Determinar tendencia
  let trendText = 'Estable';
  let TrendIcon = Minus;
  let trendColorClass = 'text-muted bg-muted-background border-border';

  if (variation > 0) {
    trendText = `Mejora (+${variation} ${variation === 1 ? 'puesto' : 'puestos'})`;
    TrendIcon = TrendingUp;
    trendColorClass = 'text-success bg-success/10 border-success/20';
  } else if (variation < 0) {
    trendText = `Descenso (${variation} ${variation === -1 ? 'puesto' : 'puestos'})`;
    TrendIcon = TrendingDown;
    trendColorClass = 'text-danger bg-danger/10 border-danger/20';
  }

  // Personalizar Tooltip de Recharts con estética Glassmorphic
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel px-3 py-2 rounded-xl border border-border text-xs shadow-lg">
          <p className="font-extrabold text-foreground">{payload[0].payload.name}</p>
          <p className="font-bold text-primary mt-1">
            Posición: <span className="text-foreground">#{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-6 shadow-sm relative overflow-hidden">
      {/* Luz neón sutil de fondo */}
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-accent/5 blur-[50px] pointer-events-none -z-10" />

      <div className="flex flex-col gap-4 border-b border-border/50 pb-4">
        
        {/* Selector de Ranking si tiene más de uno */}
        {rankingEntries.length > 1 ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ranking-select" className="text-[10px] font-bold text-muted uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-3 h-3 text-primary" />
              Selecciona el Ranking a Graficar:
            </label>
            <select
              id="ranking-select"
              value={selectedRankingId}
              onChange={(e) => setSelectedRankingId(Number(e.target.value))}
              className="w-full px-3 py-2 bg-muted-background/40 text-foreground border border-border rounded-xl focus:outline-none focus:border-primary font-bold text-xs cursor-pointer hover:bg-muted-background transition-colors"
            >
              {rankingEntries.map((entry) => (
                <option key={entry.rankingId} value={entry.rankingId}>
                  {entry.ranking.title}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Ranking</span>
            <span className="font-extrabold text-sm text-foreground line-clamp-1">
              {selectedEntry.ranking.title}
            </span>
          </div>
        )}

        {/* Tendencia / Variación */}
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-muted font-medium">Evolución de posición:</span>
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${trendColorClass}`}>
            <TrendIcon className="w-3.5 h-3.5" />
            {trendText}
          </span>
        </div>

      </div>

      {/* Gráfico Recharts */}
      <div className="w-full mt-2 relative">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData} margin={{ top: 10, right: 15, left: -25, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.25} />
            <XAxis
              dataKey="name"
              stroke="var(--muted)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              reversed // Hace que el puesto #1 esté arriba
              stroke="var(--muted)"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              dx={-5}
              allowDecimals={false}
              domain={['dataMin - 1', 'dataMax + 1']}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
            <Line
              type="monotone"
              dataKey="puesto"
              stroke="var(--primary)"
              strokeWidth={3}
              dot={{ r: 5, strokeWidth: 2, fill: 'var(--card)' }}
              activeDot={{ r: 7, strokeWidth: 0, fill: 'var(--accent)' }}
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-[10px] text-muted text-center leading-relaxed mt-2">
        * Eje Y invertido: Las posiciones más altas (#1) se muestran en la parte superior para indicar progreso ascendente.
      </p>

    </div>
  );
}
