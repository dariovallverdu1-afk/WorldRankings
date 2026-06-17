'use client';

import { useState, useRef } from 'react';
import { X, Download, ShieldCheck, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';

interface RankingEntry {
  ranking: {
    title: string;
    category: {
      name: string;
    };
  };
  score: number;
  position: number;
  variation: number;
}

interface ShareCardModalProps {
  entityName: string;
  entityType: string;
  rankingEntries: RankingEntry[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareCardModal({
  entityName,
  entityType,
  rankingEntries,
  isOpen,
  onClose,
}: ShareCardModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const readableType =
    entityType === 'pais' ? 'País' : entityType === 'ciudad' ? 'Ciudad' : 'Universidad';

  // Obtener los primeros 3 rankings para que quepan perfectamente en el tamaño del cromo
  const featuredEntries = rankingEntries.slice(0, 3);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsGenerating(true);

    try {
      // Pequeña espera para asegurar renderizado limpio
      await new Promise((resolve) => setTimeout(resolve, 300));

      const canvas = await html2canvas(cardRef.current, {
        scale: 3, // Ultra HD
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#09070f', // Fondo oscuro del cromo para evitar transparencias
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const filename = `${entityName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')}-ficha.png`;

      link.download = filename;
      link.href = imgData;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error al generar la imagen de la ficha:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Color de luces de neón en base al tipo de entidad
  const neonColorClass =
    entityType === 'pais'
      ? 'from-blue-500 to-indigo-600 border-blue-500/40 text-blue-400'
      : entityType === 'ciudad'
      ? 'from-purple-500 to-pink-600 border-purple-500/40 text-purple-400'
      : 'from-amber-500 to-orange-600 border-amber-500/40 text-amber-400';

  const glowShadowStyle =
    entityType === 'pais'
      ? 'shadow-[0_0_25px_rgba(59,130,246,0.25)]'
      : entityType === 'ciudad'
      ? 'shadow-[0_0_25px_rgba(168,85,247,0.25)]'
      : 'shadow-[0_0_25px_rgba(245,158,11,0.25)]';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative flex flex-col items-center max-w-lg w-full bg-card border border-border/80 shadow-2xl rounded-3xl p-6 overflow-hidden animate-scale-up">
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full border border-border bg-muted-background hover:bg-border/30 text-muted hover:text-foreground transition-all cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-extrabold text-foreground mb-1 text-center w-full pr-8">
          Ficha Coleccionable Oficial
        </h3>
        <p className="text-xs text-muted mb-6 text-center max-w-sm">
          Descarga esta ficha técnica visual en formato PNG de alta resolución para compartirla en tus redes sociales.
        </p>

        {/* CONTENEDOR DEL CROMO (Lo que se captura con html2canvas) */}
        <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800/80 mb-6">
          <div
            ref={cardRef}
            id="collectible-card"
            className={`w-[320px] h-[480px] rounded-2xl relative overflow-hidden bg-[#09070f] border-4 p-5 flex flex-col justify-between text-left ${glowShadowStyle} border-zinc-800`}
            style={{
              fontFamily: "'Outfit', 'Inter', system-ui, sans-serif",
            }}
          >
            {/* Luces y brillos de fondo del cromo */}
            <div className={`absolute top-0 left-1/4 w-48 h-48 rounded-full bg-gradient-to-br ${neonColorClass} opacity-15 blur-[60px] pointer-events-none`} />
            <div className="absolute bottom-0 right-1/4 w-36 h-36 rounded-full bg-gradient-to-tr from-primary to-accent opacity-10 blur-[50px] pointer-events-none" />

            {/* Encabezado del Cromo */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3 relative z-10">
              <div className="flex flex-col">
                <span className="text-[8px] font-black tracking-[0.2em] text-muted uppercase">
                  AutoRank Collectible
                </span>
                <span className="text-[10px] font-bold text-white uppercase mt-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400 animate-pulse" />
                  Ficha Oficial
                </span>
              </div>
              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded bg-white/5 border border-white/10 tracking-wider uppercase text-white`}>
                {readableType}
              </span>
            </div>

            {/* Contenido Principal (Nombre y Detalle de la Entidad) */}
            <div className="my-auto py-2 relative z-10">
              <h2 className="text-3xl font-black text-white tracking-tight leading-none mb-1 drop-shadow">
                {entityName}
              </h2>
              <span className={`text-[10px] font-extrabold uppercase tracking-widest bg-gradient-to-r ${neonColorClass} bg-clip-text text-transparent`}>
                ★ RENDIMIENTO CERTIFICADO ★
              </span>

              {/* Listado de Rankings */}
              <div className="flex flex-col gap-2.5 mt-5">
                {featuredEntries.length === 0 ? (
                  <div className="py-6 text-center text-xs text-white/40 italic">
                    Sin clasificaciones oficiales todavía.
                  </div>
                ) : (
                  featuredEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white/[0.03] border border-white/10 rounded-xl flex items-center justify-between gap-3 backdrop-blur-sm"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="text-[8px] font-extrabold text-primary uppercase tracking-wider">
                          {entry.ranking.category.name}
                        </span>
                        <span className="text-[10px] font-bold text-white/90 truncate leading-snug">
                          {entry.ranking.title}
                        </span>
                        <span className="text-[8px] text-white/50 mt-0.5">
                          Score: {entry.score.toLocaleString('es-ES')}
                        </span>
                      </div>
                      
                      <div className="flex flex-col items-center justify-center bg-white/5 border border-white/10 rounded-lg w-12 h-10 shrink-0 shadow-inner">
                        <span className="text-[7px] text-white/40 font-bold uppercase">Puesto</span>
                        <span className="text-sm font-black text-white leading-none">
                          #{entry.position}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Pie del Cromo */}
            <div className="border-t border-white/10 pt-3 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-1.5 text-white/70">
                <ShieldCheck className="w-4 h-4 text-emerald-500 fill-emerald-500/10 shrink-0" />
                <span className="text-[9px] font-bold uppercase tracking-wider">
                  Verificado
                </span>
              </div>
              
              {/* Código de Barras Decorativo Retro */}
              <div className="flex items-center gap-0.5 opacity-60">
                <div className="w-[1px] h-3 bg-white" />
                <div className="w-[2px] h-3 bg-white" />
                <div className="w-[1px] h-3 bg-white" />
                <div className="w-[3px] h-3 bg-white" />
                <div className="w-[1px] h-3 bg-white" />
                <div className="w-[2px] h-3 bg-white" />
                <div className="w-[4px] h-3 bg-white" />
                <span className="text-[6px] text-white/50 ml-1 font-mono tracking-tight">AR-{(entityName.substring(0,3)).toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border text-foreground hover:bg-muted-background transition-colors font-bold text-sm cursor-pointer text-center"
          >
            Cerrar
          </button>
          <button
            onClick={handleDownload}
            disabled={isGenerating}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/95 transition-all font-bold text-sm cursor-pointer shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? 'Generando...' : 'Descargar PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
