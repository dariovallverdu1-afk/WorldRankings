'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Scale, ArrowLeftRight, HelpCircle } from 'lucide-react';
import EntitySelector from './EntitySelector';

interface Entity {
  id: number;
  name: string;
  slug: string;
  type: string;
  description: string | null;
}

interface CompareInterfaceProps {
  initialEntityA: Entity | null;
  initialEntityB: Entity | null;
}

export default function CompareInterface({
  initialEntityA,
  initialEntityB,
}: CompareInterfaceProps) {
  const [entityA, setEntityA] = useState<Entity | null>(initialEntityA);
  const [entityB, setEntityB] = useState<Entity | null>(initialEntityB);
  const router = useRouter();

  const handleCompare = () => {
    if (entityA && entityB) {
      router.push(`/comparar?a=${entityA.slug}&b=${entityB.slug}`);
    }
  };

  const handleClearAll = () => {
    setEntityA(null);
    setEntityB(null);
    router.push('/comparar');
  };

  const isReady = !!(entityA && entityB);

  return (
    <div className="w-full glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col gap-6 shadow-xl border border-border/40">
      {/* Luz neón decorativa de fondo */}
      <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-primary/10 blur-[80px] pointer-events-none -z-10" />
      <div className="absolute -bottom-10 -right-10 w-48 h-48 rounded-full bg-accent/10 blur-[80px] pointer-events-none -z-10" />

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/15 border border-primary/20 text-primary rounded-2xl">
            <Scale className="w-6 h-6" />
          </div>
          <div className="text-left">
            <h2 className="text-xl md:text-2xl font-extrabold text-foreground tracking-tight">
              Comparador de Entidades
            </h2>
            <p className="text-xs text-muted">
              Compara posiciones, puntuaciones e historial entre países, ciudades o universidades.
            </p>
          </div>
        </div>

        {(entityA || entityB) && (
          <button
            onClick={handleClearAll}
            className="text-xs font-bold text-muted hover:text-danger hover:underline transition-colors px-3 py-1.5 rounded-xl bg-muted-background/30 border border-border/50 cursor-pointer"
          >
            Limpiar Comparación
          </button>
        )}
      </div>

      {/* Selectores */}
      <div className="flex flex-col lg:flex-row items-center gap-6 w-full">
        <div className="w-full flex-1">
          <EntitySelector
            label="Entidad A"
            placeholder="Buscar primer lugar o universidad..."
            selectedEntity={entityA}
            onSelect={setEntityA}
            excludeSlug={entityB?.slug}
          />
        </div>

        {/* Ícono de Intercambio */}
        <div className="p-3 bg-muted-background/40 border border-border text-muted rounded-full shrink-0 flex items-center justify-center">
          <ArrowLeftRight className="w-5 h-5 text-primary" />
        </div>

        <div className="w-full flex-1">
          <EntitySelector
            label="Entidad B"
            placeholder="Buscar segundo lugar o universidad..."
            selectedEntity={entityB}
            onSelect={setEntityB}
            excludeSlug={entityA?.slug}
          />
        </div>
      </div>

      {/* Botón de Acción */}
      <div className="mt-2 flex justify-center">
        <button
          onClick={handleCompare}
          disabled={!isReady}
          className={`px-8 py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all shadow-lg active:scale-98 cursor-pointer flex items-center gap-2 ${
            isReady
              ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 shadow-primary/25'
              : 'bg-muted-background text-muted border border-border/60 cursor-not-allowed shadow-none'
          }`}
        >
          <Scale className="w-4 h-4" />
          Comparar Ahora
        </button>
      </div>
    </div>
  );
}
