import React, { useState } from 'react';
import { Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import {
  buildCharacterTheme,
  searchCharacters,
  type CharacterResult,
} from '../lib/characterThemes';
import type { CharacterTheme } from '../types';

interface CharacterThemePickerProps {
  current?: CharacterTheme;
  onSelect: (theme?: CharacterTheme) => void;
}

const QUICK_SUGGESTIONS: { label: string; source: 'anime' | 'pokemon' }[] = [
  { label: 'Gojo', source: 'anime' },
  { label: 'Totoro', source: 'anime' },
  { label: 'Luffy', source: 'anime' },
  { label: 'Pikachu', source: 'pokemon' },
  { label: 'Gengar', source: 'pokemon' },
  { label: 'Eevee', source: 'pokemon' },
];

export const CharacterThemePicker: React.FC<CharacterThemePickerProps> = ({
  current,
  onSelect,
}) => {
  const [source, setSource] = useState<'anime' | 'pokemon'>(current?.source ?? 'anime');
  const [query, setQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [results, setResults] = useState<CharacterResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [emptyMsg, setEmptyMsg] = useState<string | null>(null);

  const runSearch = async (term: string, src: 'anime' | 'pokemon') => {
    if (!term.trim()) return;
    setLoading(true);
    setEmptyMsg(null);
    try {
      const list = await searchCharacters(term, src);
      setResults(list);
      if (list.length === 0) {
        setEmptyMsg(
          src === 'pokemon'
            ? 'No encontramos ese Pokémon. Prueba el nombre exacto (ej. pikachu, eevee, gengar).'
            : 'No encontramos personajes con ese nombre. Prueba en inglés o japonés.'
        );
      }
    } catch {
      setEmptyMsg('No se pudo conectar al catálogo de personajes ahora mismo.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (char: CharacterResult) => {
    setApplyingId(char.id);
    try {
      const generated = await buildCharacterTheme(char, darkMode);
      onSelect(generated);
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Tema de personaje activo */}
      {current && (
        <div className="subtle-surface flex items-center justify-between gap-3 rounded-2xl p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={current.imageUrl}
              alt={current.name}
              className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold">{current.name}</p>
              <p className="text-[11px] opacity-65">Tema generado automáticamente</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            className="rounded-full p-1.5 opacity-70 hover:bg-black/10 hover:opacity-100"
            title="Quitar tema de personaje"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Selector de fuente + claro/oscuro */}
      <div className="flex items-center justify-between gap-2">
        <div className="subtle-surface inline-flex rounded-full p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => {
              setSource('anime');
              setResults([]);
              setEmptyMsg(null);
            }}
            className={`rounded-full px-3 py-1 transition ${
              source === 'anime' ? 'accent-btn' : 'opacity-70'
            }`}
          >
            Anime / Manga
          </button>
          <button
            type="button"
            onClick={() => {
              setSource('pokemon');
              setResults([]);
              setEmptyMsg(null);
            }}
            className={`rounded-full px-3 py-1 transition ${
              source === 'pokemon' ? 'accent-btn' : 'opacity-70'
            }`}
          >
            Pokémon
          </button>
        </div>

        <button
          type="button"
          onClick={() => setDarkMode((d) => !d)}
          className="subtle-surface inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold"
          title="Generar paleta clara u oscura"
        >
          {darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          {darkMode ? 'Oscuro' : 'Claro'}
        </button>
      </div>

      {/* Buscador */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 opacity-45" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void runSearch(query, source);
              }
            }}
            placeholder={
              source === 'anime' ? 'Busca: Gojo, Luffy, Totoro...' : 'Busca: Pikachu, Gengar...'
            }
            className="w-full rounded-full border border-black/15 bg-transparent py-2 pr-3 pl-8 text-xs outline-none focus:border-amber-600"
          />
        </div>
        <button
          type="button"
          disabled={loading || !query.trim()}
          onClick={() => void runSearch(query, source)}
          className="accent-btn rounded-full px-4 text-xs font-semibold disabled:opacity-45"
        >
          {loading ? '...' : 'Buscar'}
        </button>
      </div>

      {/* Sugerencias rápidas de 1 toque */}
      {results.length === 0 && !loading && (
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SUGGESTIONS.filter((s) => s.source === source).map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setQuery(s.label);
                void runSearch(s.label, s.source);
              }}
              className="subtle-surface inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold opacity-80 hover:opacity-100"
            >
              <Sparkles className="h-3 w-3" />
              {s.label}
            </button>
          ))}
        </div>
      )}

      {emptyMsg && <p className="text-xs opacity-65">{emptyMsg}</p>}

      {/* Resultados visuales */}
      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {results.map((char) => (
            <button
              key={char.id}
              type="button"
              disabled={applyingId === char.id}
              onClick={() => void handleApply(char)}
              className={`subtle-surface flex items-center gap-2 rounded-2xl p-2 text-left transition hover:brightness-95 active:scale-95 ${
                current?.id === char.id ? 'ring-2 ring-amber-500' : ''
              }`}
            >
              <img
                src={char.imageUrl}
                alt={char.name}
                className="h-10 w-10 shrink-0 rounded-xl object-cover bg-white/60"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{char.name}</p>
                <p className="truncate text-[10px] opacity-60">
                  {applyingId === char.id ? 'Aplicando...' : char.subtitle || 'Aplicar tema'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
