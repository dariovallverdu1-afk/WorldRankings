'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Download, Lock, Check } from 'lucide-react';

interface FavoriteButtonProps {
  rankingSlug: string;
  initialFavorited: boolean;
  isLoggedIn: boolean;
}

export function FavoriteButton({ rankingSlug, initialFavorited, isLoggedIn }: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleToggleFavorite = async () => {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rankingSlug }),
      });

      if (res.ok) {
        const data = await res.json();
        setFavorited(data.favorited);
        router.refresh(); // Actualiza la Home/Navbar si es necesario
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleFavorite}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
        favorited
          ? 'bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20'
          : 'bg-muted-background/30 text-muted border-border hover:text-foreground hover:bg-muted-background'
      }`}
    >
      <Star className={`w-4 h-4 ${favorited ? 'fill-amber-500 text-amber-500' : ''}`} />
      <span>{favorited ? 'Guardado en Favoritos' : 'Añadir a Favoritos'}</span>
    </button>
  );
}

interface DownloadCSVButtonProps {
  rankingTitle: string;
  isLoggedIn: boolean;
  entries: Array<{
    position: number;
    entityName: string;
    score: number;
    variation: number;
  }>;
}

export function DownloadCSVButton({ rankingTitle, isLoggedIn, entries }: DownloadCSVButtonProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    if (!isLoggedIn) return;

    // Generar el contenido del CSV
    const headers = ['Posicion', 'Nombre', 'Puntuacion', 'Variacion'].join(',');
    const rows = entries.map((entry) => 
      [entry.position, `"${entry.entityName}"`, entry.score, entry.variation].join(',')
    );
    const csvContent = [headers, ...rows].join('\n');

    // Crear archivo y descargar
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Normalizar nombre de archivo
    const filename = rankingTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-') + '.csv';

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  if (!isLoggedIn) {
    return (
      <div className="relative group">
        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-muted-background/20 text-muted border border-border/50 cursor-not-allowed opacity-60"
        >
          <Lock className="w-4 h-4" />
          <span>Descargar CSV</span>
        </button>
        {/* Tooltip de ventaja */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-foreground text-background text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          Inicia sesión para desbloquear la descarga
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleDownload}
      className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-white transition-all cursor-pointer"
    >
      {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
      <span>{downloaded ? '¡Descargado!' : 'Descargar CSV'}</span>
    </button>
  );
}
