'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, MapPin, X, HelpCircle } from 'lucide-react';

interface Entity {
  id: number;
  name: string;
  slug: string;
  type: string;
  description: string | null;
}

interface EntitySelectorProps {
  label: string;
  placeholder?: string;
  selectedEntity: Entity | null;
  onSelect: (entity: Entity | null) => void;
  excludeSlug?: string;
}

export default function EntitySelector({
  label,
  placeholder = 'Escribe para buscar...',
  selectedEntity,
  onSelect,
  excludeSlug,
}: EntitySelectorProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Entity[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown si se hace clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Búsqueda reactiva con debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          // Filtrar por entidades y excluir el slug indicado si aplica
          let filteredEntities: Entity[] = data.entities || [];
          if (excludeSlug) {
            filteredEntities = filteredEntities.filter((e) => e.slug !== excludeSlug);
          }
          setResults(filteredEntities);
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Error al buscar entidades:', error);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [query, excludeSlug]);

  const handleSelect = (entity: Entity) => {
    onSelect(entity);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    onSelect(null);
    setQuery('');
  };

  const getReadableType = (type: string) => {
    switch (type) {
      case 'pais':
        return 'País';
      case 'ciudad':
        return 'Ciudad';
      case 'universidad':
        return 'Universidad';
      default:
        return type;
    }
  };

  return (
    <div ref={dropdownRef} className="flex flex-col gap-2 w-full relative">
      <label className="text-xs font-bold uppercase tracking-wider text-muted px-1">
        {label}
      </label>

      {selectedEntity ? (
        // Estado Seleccionado
        <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-2xl transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-foreground">
                {selectedEntity.name}
              </span>
              <span className="text-[10px] font-semibold text-muted uppercase tracking-wide">
                {getReadableType(selectedEntity.type)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg hover:bg-muted-background text-muted hover:text-foreground transition-colors cursor-pointer"
            title="Cambiar selección"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        // Campo de entrada para búsqueda
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            placeholder={placeholder}
            className="w-full pl-11 pr-10 py-3 bg-muted-background/40 text-foreground border border-border rounded-2xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium text-sm placeholder-muted/50"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">
            {isLoading ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin text-primary" />
            ) : (
              <Search className="w-4.5 h-4.5" />
            )}
          </div>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-foreground px-1.5 py-0.5 rounded bg-muted-background transition-colors"
            >
              Borrar
            </button>
          )}

          {/* Dropdown de autocompletado */}
          {isOpen && query.trim().length >= 2 && (
            <div className="absolute top-full left-0 right-0 mt-2 p-1.5 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-1 duration-150 max-h-60 overflow-y-auto">
              {results.length > 0 ? (
                <ul className="space-y-0.5">
                  {results.map((entity) => (
                    <li key={entity.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(entity)}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-muted-background transition-all duration-200 group flex items-center gap-3"
                      >
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/10 border border-primary/20 text-primary rounded-full group-hover:bg-primary group-hover:text-white transition-all capitalize">
                          {getReadableType(entity.type)}
                        </span>
                        <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {entity.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : !isLoading ? (
                <div className="py-6 text-center text-xs text-muted flex flex-col items-center gap-1">
                  <HelpCircle className="w-5 h-5 text-muted/60" />
                  <span>No se encontraron coincidencias</span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
