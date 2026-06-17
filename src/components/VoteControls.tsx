'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface VoteControlsProps {
  rankingEntryId: number;
  initialVoteCount: number;
  initialUserVote: number; // 0 (no voted), 1 (upvoted), -1 (downvoted)
  isLoggedIn: boolean;
}

export default function VoteControls({
  rankingEntryId,
  initialVoteCount,
  initialUserVote,
  isLoggedIn,
}: VoteControlsProps) {
  const [voteCount, setVoteCount] = useState(initialVoteCount);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [isVoting, setIsVoting] = useState(false);
  const [showAuthToast, setShowAuthToast] = useState(false);
  const router = useRouter();

  const handleVote = async (value: 1 | -1) => {
    if (!isLoggedIn) {
      setShowAuthToast(true);
      // Ocultar el toast tras 6 segundos automáticamente
      setTimeout(() => setShowAuthToast(false), 6000);
      return;
    }

    if (isVoting) return;

    // Determinar el voto objetivo (si pulsa el mismo botón, se retira el voto)
    const targetVote = userVote === value ? 0 : value;

    // Calcular cambio neto optimista en base de datos
    let change = 0;
    if (userVote === value) {
      change = -value;
    } else if (userVote === 0) {
      change = value;
    } else {
      change = value * 2;
    }

    const optimisticVoteCount = voteCount + change;

    // Aplicar estado optimista inmediatamente
    setVoteCount(optimisticVoteCount);
    setUserVote(targetVote);
    setIsVoting(true);

    try {
      const response = await fetch('/api/rankings/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rankingEntryId, value }),
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();
      if (data.success) {
        setVoteCount(data.voteCount);
        setUserVote(data.userVote);
        // Refrescar para reordenar la tabla en el servidor si es de la comunidad
        router.refresh();
      } else {
        throw new Error(data.error || 'Fallo del servidor');
      }
    } catch (error) {
      console.error('Error al registrar el voto:', error);
      // Revertir el estado optimista ante fallos de red/servidor
      setVoteCount(voteCount);
      setUserVote(userVote);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <>
      <div className="flex flex-col items-center gap-0.5 min-w-[50px] select-none mx-auto">
        {/* Botón de Votar Positivo (Upvote) */}
        <button
          onClick={() => handleVote(1)}
          disabled={isVoting}
          aria-label="Votar positivo"
          className={`p-1 rounded-lg border transition-all duration-200 cursor-pointer ${
            userVote === 1
              ? 'bg-success/15 border-success/30 text-success scale-105 shadow-sm shadow-success/10'
              : 'border-transparent text-muted hover:text-success hover:bg-success/5 hover:border-success/20'
          }`}
        >
          <ChevronUp className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Contador Neto */}
        <span
          className={`text-xs font-black tabular-nums transition-colors duration-200 ${
            userVote === 1
              ? 'text-success font-black'
              : userVote === -1
              ? 'text-danger font-black'
              : 'text-muted font-bold'
          }`}
        >
          {voteCount > 0 ? `+${voteCount}` : voteCount}
        </span>

        {/* Botón de Votar Negativo (Downvote) */}
        <button
          onClick={() => handleVote(-1)}
          disabled={isVoting}
          aria-label="Votar negativo"
          className={`p-1 rounded-lg border transition-all duration-200 cursor-pointer ${
            userVote === -1
              ? 'bg-danger/15 border-danger/30 text-danger scale-105 shadow-sm shadow-danger/10'
              : 'border-transparent text-muted hover:text-danger hover:bg-danger/5 hover:border-danger/20'
          }`}
        >
          <ChevronDown className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>

      {/* Alerta / Toast flotante elegante para usuarios no logueados */}
      {showAuthToast && (
        <div className="fixed bottom-6 right-6 z-[9999] p-4 bg-card border border-border/80 shadow-2xl rounded-2xl flex flex-col gap-3 max-w-sm animate-fade-in-up glass-panel">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20 text-sm">
              🔑
            </div>
            <div className="text-left">
              <h4 className="font-bold text-sm text-foreground">Inicio de sesión requerido</h4>
              <p className="text-xs text-muted leading-relaxed mt-0.5">
                Debes estar registrado para votar y participar en los rankings de la comunidad.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 justify-end mt-1 text-xs">
            <button
              onClick={() => setShowAuthToast(false)}
              className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted-background transition-colors cursor-pointer font-semibold text-foreground"
            >
              Cerrar
            </button>
            <a
              href="/login"
              className="px-3 py-1.5 rounded-lg bg-primary text-white hover:bg-primary/95 hover:shadow-md transition-all font-bold"
            >
              Iniciar Sesión
            </a>
          </div>
        </div>
      )}
    </>
  );
}
