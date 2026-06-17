'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, Sparkles, Database, FileText } from 'lucide-react';

interface SearchResult {
  rankings: Array<{ id: number; title: string; slug: string; category: { name: string } }>;
  entities: Array<{ id: number; name: string; slug: string; type: string }>;
}

export default function SearchBar({ placeholder = 'Buscar rankings o países, ciudades...' }: { placeholder?: string }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Cerrar el dropdown al hacer clic fuera del componente
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Buscar con debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      setIsLoading(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          setResults(data);
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Error al realizar búsqueda:', error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelectResult = (path: string) => {
    setIsOpen(false);
    setQuery('');
    router.push(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      // Redirigir a una página de resultados de búsqueda general o simplemente al primer resultado si hay,
      // o dejarlo abierto. Para un MVP, el autocomplete es excelente. Si presiona enter, cerramos.
      setIsOpen(false);
    }
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-xl mx-auto z-40">
      <form onSubmit={handleSearchSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-12 pr-10 py-3.5 bg-card text-foreground border border-border rounded-full shadow-lg hover:border-muted focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300 placeholder-muted/70 text-base"
        />
        <div className="absolute left-4.5 top-1/2 -translate-y-1/2 text-muted">
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          ) : (
            <Search className="w-5 h-5 text-muted" />
          )}
        </div>
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults(null);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted hover:text-foreground px-2 py-1 rounded bg-muted-background transition-colors"
          >
            Limpiar
          </button>
        )}
      </form>

      {/* Dropdown de resultados */}
      {isOpen && (results?.rankings?.length || results?.entities?.length) ? (
        <div className="absolute top-full left-0 right-0 mt-3 p-2 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200">
          
          {/* Resultados de Rankings */}
          {results.rankings.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                <FileText className="w-3.5 h-3.5 text-primary" />
                <span>Rankings</span>
              </div>
              <ul className="space-y-0.5">
                {results.rankings.map((ranking) => (
                  <li key={ranking.id}>
                    <button
                      onClick={() => handleSelectResult(`/ranking/${ranking.slug}`)}
                      className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-muted-background transition-all duration-200 group flex items-start gap-2.5"
                    >
                      <Sparkles className="w-4 h-4 text-accent mt-0.5 group-hover:scale-110 transition-transform" />
                      <div>
                        <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {ranking.title}
                        </div>
                        <div className="text-xs text-muted">
                          Categoría: {ranking.category.name}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Resultados de Entidades */}
          {results.entities.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                <Database className="w-3.5 h-3.5 text-accent" />
                <span>Lugares e Instituciones</span>
              </div>
              <ul className="space-y-0.5">
                {results.entities.map((entity) => {
                  // Mapear el tipo a español para mejor estética
                  const readableType =
                    entity.type === 'pais' ? 'País' : entity.type === 'ciudad' ? 'Ciudad' : 'Universidad';
                  
                  return (
                    <li key={entity.id}>
                      <button
                        onClick={() => handleSelectResult(`/${entity.type}/${entity.slug}`)}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-muted-background transition-all duration-200 group flex items-start gap-2.5"
                      >
                        <span className="text-xs font-medium px-2 py-0.5 bg-muted-background rounded-full border border-border group-hover:bg-card transition-colors capitalize mt-0.5 text-muted">
                          {readableType}
                        </span>
                        <div>
                          <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                            {entity.name}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : isOpen && query.trim().length >= 2 && !isLoading ? (
        <div className="absolute top-full left-0 right-0 mt-3 p-5 bg-card border border-border rounded-2xl shadow-2xl text-center text-muted text-sm">
          No se encontraron resultados para &quot;{query}&quot;
        </div>
      ) : null}
    </div>
  );
}
