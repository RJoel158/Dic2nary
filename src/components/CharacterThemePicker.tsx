import React, { useState } from 'react';
import { Image as ImageIcon, Moon, Palette, Search, Sparkles, Sun, X } from 'lucide-react';
import {
  buildCharacterTheme,
  ICONIC_CHARACTER_THEMES,
  searchCharacters,
  toggleCharacterThemeDarkMode,
  type CharacterResult,
  type CharacterSource,
} from '../lib/characterThemes';
import type { CharacterDisplayMode, CharacterTheme } from '../types';

interface CharacterThemePickerProps {
  current?: CharacterTheme;
  onSelect: (theme?: CharacterTheme) => void;
}

const DISPLAY_MODES: { id: CharacterDisplayMode; label: string }[] = [
  { id: 'both', label: 'Mascota + Fondo' },
  { id: 'mascot', label: 'Solo mascota' },
  { id: 'backdrop', label: 'Solo fondo' },
  { id: 'colors', label: 'Solo colores' },
];

export const CharacterThemePicker: React.FC<CharacterThemePickerProps> = ({
  current,
  onSelect,
}) => {
  const [source, setSource] = useState<CharacterSource>('cartoon');
  const [query, setQuery] = useState('');
  const [darkMode, setDarkMode] = useState(Boolean(current?.darkMode));
  const [results, setResults] = useState<CharacterResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [emptyMsg, setEmptyMsg] = useState<string | null>(null);

  const runSearch = async (term: string, src: CharacterSource) => {
    if (!term.trim()) return;
    setLoading(true);
    setEmptyMsg(null);
    try {
      const list = await searchCharacters(term, src);
      setResults(list);
      if (list.length === 0) {
        setEmptyMsg(
          src === 'pokemon'
            ? 'Prueba el nombre exacto en inglés (ej. pikachu, gengar, eevee, jigglypuff).'
            : 'No encontramos resultados con imagen. Prueba otro nombre o cambia de categoría.'
        );
      }
    } catch {
      setEmptyMsg('No se pudo conectar al catálogo ahora mismo. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (char: CharacterResult) => {
    setApplyingId(char.id);
    try {
      const generated = await buildCharacterTheme(char, darkMode, current?.displayMode ?? 'both');
      onSelect(generated);
    } finally {
      setApplyingId(null);
    }
  };

  const handleModeChange = (mode: CharacterDisplayMode) => {
    if (!current) return;
    onSelect({ ...current, displayMode: mode });
  };

  const handleToggleDark = () => {
    if (current) {
      const updated = toggleCharacterThemeDarkMode(current);
      setDarkMode(Boolean(updated.darkMode));
      onSelect(updated);
    } else {
      setDarkMode((d) => !d);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tarjeta de tema activo + controles de Mascota / Fondo / Claro-Oscuro */}
      {current && (
        <div className="subtle-surface space-y-3 rounded-2xl p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {current.mascotUrl || current.imageUrl ? (
                <img
                  src={current.mascotUrl || current.imageUrl}
                  alt={current.name}
                  className="h-11 w-11 shrink-0 rounded-xl bg-white/85 object-contain p-0.5 shadow-xs"
                />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/85 text-2xl">
                  {current.badgeEmoji || '✨'}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{current.name}</p>
                <div className="mt-1 flex items-center gap-1">
                  {[current.bgPage, current.accent, current.accentSecondary || current.bgSubtle].map(
                    (hex, i) => (
                      <span
                        key={i}
                        style={{ backgroundColor: hex }}
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                      />
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleDark}
                className="card-surface inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold"
                title="Cambiar entre claro y oscuro"
              >
                {current.darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {current.darkMode ? 'Claro' : 'Oscuro'}
              </button>
              <button
                type="button"
                onClick={() => onSelect(undefined)}
                className="rounded-full p-1.5 opacity-70 hover:bg-black/10 hover:opacity-100"
                title="Quitar tema de personaje"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Cómo mostrar al personaje (Mascota / Fondo / Ambos / Solo colores) */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {DISPLAY_MODES.map((m) => {
              const active = (current.displayMode ?? 'both') === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    active ? 'accent-btn' : 'card-surface opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.id === 'both' && <Sparkles className="h-3 w-3" />}
                  {m.id === 'backdrop' && <ImageIcon className="h-3 w-3" />}
                  {m.id === 'colors' && <Palette className="h-3 w-3" />}
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Galería instantánea de personajes populares (1 toque) */}
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {ICONIC_CHARACTER_THEMES.map((preset) => {
          const active = current?.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onSelect({
                  ...preset,
                  displayMode: current?.displayMode ?? preset.displayMode ?? 'both',
                })
              }
              style={{
                backgroundColor: preset.bgCard,
                color: preset.textMain,
                borderColor: active ? preset.accent : preset.borderColor,
              }}
              className={`flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left transition active:scale-95 ${
                active ? 'shadow-md scale-[1.02]' : 'opacity-90 hover:opacity-100'
              }`}
            >
              {preset.mascotUrl || preset.imageUrl ? (
                <img
                  src={preset.mascotUrl || preset.imageUrl}
                  alt={preset.name}
                  className="h-8 w-8 rounded-full bg-white object-contain p-0.5"
                />
              ) : (
                <span className="text-lg leading-none">{preset.badgeEmoji}</span>
              )}
              <div>
                <div className="text-xs font-bold leading-tight">{preset.name}</div>
                <span
                  style={{ backgroundColor: preset.accent }}
                  className="mt-0.5 block h-1.5 w-7 rounded-full"
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Buscador universal en vivo (4 APIs) */}
      <div className="space-y-2.5 pt-1">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'cartoon', label: 'Caricaturas / Sanrio' },
              { id: 'anime', label: 'Anime' },
              { id: 'disney', label: 'Disney' },
              { id: 'pokemon', label: 'Pokémon (GIF)' },
            ] as { id: CharacterSource; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSource(tab.id);
                setResults([]);
                setEmptyMsg(null);
              }}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                source === tab.id ? 'accent-btn' : 'subtle-surface opacity-75 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="subtle-surface relative flex-1 rounded-full">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 opacity-45" />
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
                source === 'cartoon'
                  ? 'Snoopy, Hello Kitty, Garfield, SpongeBob...'
                  : source === 'anime'
                    ? 'Gojo, Totoro, Sailor Moon, Luffy...'
                    : source === 'disney'
                      ? 'Stitch, Winnie the Pooh, Baymax, Simba...'
                      : 'Pikachu, Gengar, Eevee, Jigglypuff...'
              }
              className="h-10 w-full rounded-full bg-transparent pr-3 pl-9 text-xs outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading || !query.trim()}
            onClick={() => void runSearch(query, source)}
            className="accent-btn h-10 rounded-full px-4 text-xs font-semibold disabled:opacity-45"
          >
            {loading ? '...' : 'Buscar'}
          </button>
        </div>

        {emptyMsg && <p className="text-xs opacity-65">{emptyMsg}</p>}

        {results.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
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
                  src={char.mascotUrl || char.imageUrl}
                  alt={char.name}
                  className="h-11 w-11 shrink-0 rounded-xl bg-white/85 object-contain p-0.5"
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
    </div>
  );
};
