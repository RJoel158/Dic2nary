import React, { useState } from 'react';
import { Footprints, Search, Sparkles, X } from 'lucide-react';
import {
  isGiphyConfigured,
  searchGiphyStickers,
  type GiphyStickerResult,
} from '../lib/giphy';
import { PRESET_TAMAGOTCHIS, searchTamagotchiPet } from '../lib/tamagotchiCatalog';
import type { TamagotchiPet } from '../types';
import { PixelMascotSprite } from './PixelMascotSprite';

interface TamagotchiPickerProps {
  current?: TamagotchiPet;
  onSelect: (pet?: TamagotchiPet) => void;
}

const GIPHY_CHIPS = [
  'snoopy',
  'hello kitty',
  'kuromi',
  'cinnamoroll',
  'my melody',
  'stitch',
  'totoro',
  'kirby',
  'pixel art cat',
];

export const TamagotchiPicker: React.FC<TamagotchiPickerProps> = ({ current, onSelect }) => {
  const [source, setSource] = useState<'giphy' | 'pokemon'>(
    isGiphyConfigured ? 'giphy' : 'pokemon'
  );
  const [style, setStyle] = useState<'pixel' | '3d'>(current?.style ?? 'pixel');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [giphyResults, setGiphyResults] = useState<GiphyStickerResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleStyleToggle = (nextStyle: 'pixel' | '3d') => {
    setStyle(nextStyle);
    if (current && !current.spriteId && current.id.startsWith('pet-')) {
      onSelect({ ...current, style: nextStyle });
    }
  };

  const handleToggleRoam = () => {
    if (!current) return;
    onSelect({ ...current, roamEnabled: !current.roamEnabled });
  };

  const runGiphySearch = async (term: string) => {
    if (!term.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const list = await searchGiphyStickers(term, 12);
      setGiphyResults(list);
      if (list.length === 0) {
        setError('No encontramos stickers animados con ese término. Prueba en inglés (ej. snoopy, kuromi).');
      }
    } catch {
      setError('Error conectando con GIPHY Stickers.');
    } finally {
      setSearching(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (source === 'giphy') {
      await runGiphySearch(query);
      return;
    }

    setSearching(true);
    setError(null);
    try {
      const found = await searchTamagotchiPet(query, style);
      if (found) {
        onSelect({ ...found, roamEnabled: current?.roamEnabled ?? true });
        setQuery('');
      } else {
        setError('No encontramos ese Pokémon. Prueba: snorlax, lucario, ditto, sylveon, mudkip.');
      }
    } catch {
      setError('No se pudo buscar ahora mismo.');
    } finally {
      setSearching(false);
    }
  };

  const selectGiphyMascot = (item: GiphyStickerResult) => {
    onSelect({
      id: `giphy-${item.id}`,
      name: item.title.slice(0, 24),
      style: '3d',
      pixelUrl: item.fullUrl,
      model3dUrl: item.fullUrl,
      roamEnabled: current?.roamEnabled ?? true,
    });
  };

  const isPokemonPet = Boolean(current && !current.spriteId && current.id.startsWith('pet-'));

  return (
    <div className="space-y-4">
      {/* Mascota activa */}
      {current ? (
        <div className="subtle-surface space-y-3 rounded-2xl p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {current.spriteId ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/80 p-1">
                  <PixelMascotSprite spriteId={current.spriteId} className="h-10 w-10" />
                </div>
              ) : (
                <img
                  src={current.style === 'pixel' ? current.pixelUrl : current.model3dUrl}
                  alt={current.name}
                  style={
                    isPokemonPet && current.style === 'pixel'
                      ? { imageRendering: 'pixelated' }
                      : undefined
                  }
                  className="h-12 w-12 rounded-xl bg-white/80 object-contain p-1"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">{current.name}</p>
                <p className="text-[11px] opacity-65">
                  {current.roamEnabled ? 'Caminando libre' : 'Quieta en esquina'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelect(undefined)}
              className="rounded-full p-1.5 opacity-65 hover:bg-black/10 hover:opacity-100"
              title="Quitar mascota"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPokemonPet && (
              <div className="card-surface inline-flex rounded-full p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => handleStyleToggle('pixel')}
                  className={`rounded-full px-3 py-1 transition ${
                    current.style === 'pixel' ? 'accent-btn' : 'opacity-70'
                  }`}
                >
                  Pixel Art
                </button>
                <button
                  type="button"
                  onClick={() => handleStyleToggle('3d')}
                  className={`rounded-full px-3 py-1 transition ${
                    current.style === '3d' ? 'accent-btn' : 'opacity-70'
                  }`}
                >
                  3D Animado
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleToggleRoam}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                current.roamEnabled ? 'accent-soft-badge' : 'card-surface opacity-75'
              }`}
            >
              <Footprints className="h-3.5 w-3.5" />
              {current.roamEnabled ? 'Camina libre' : 'Quieta'}
            </button>
          </div>
        </div>
      ) : (
        <div className="subtle-surface rounded-2xl p-3 text-xs opacity-75">
          Elige una mascota animada para que camine por la pantalla y aparezca en tu widget de Android.
        </div>
      )}

      {/* Selector de fuente: GIPHY Stickers (Sanrio/Snoopy/Anime) vs Pokémon */}
      <div className="subtle-surface grid grid-cols-2 rounded-full p-1 text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => {
            setSource('giphy');
            setError(null);
          }}
          className={`rounded-full py-1.5 transition ${
            source === 'giphy' ? 'accent-btn shadow-xs' : 'opacity-70'
          }`}
        >
          ✨ Sanrio / Snoopy / Anime
        </button>
        <button
          type="button"
          onClick={() => {
            setSource('pokemon');
            setError(null);
          }}
          className={`rounded-full py-1.5 transition ${
            source === 'pokemon' ? 'accent-btn shadow-xs' : 'opacity-70'
          }`}
        >
          ⚡ Pokémon (Pixel / 3D)
        </button>
      </div>

      {/* Buscador */}
      {source === 'giphy' && !isGiphyConfigured ? (
        <div className="subtle-surface rounded-2xl p-3 text-xs opacity-75">
          Falta agregar <code>VITE_GIPHY_API_KEY</code> para buscar miles de stickers animados transparentes de Snoopy, Sanrio y anime. Mientras tanto puedes usar los pixel-art integrados abajo.
        </div>
      ) : (
        <form onSubmit={(e) => void handleSearch(e)} className="space-y-2.5">
          <div className="flex gap-2">
            <div className="subtle-surface relative flex-1 rounded-full">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 opacity-45" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  source === 'giphy'
                    ? 'Snoopy, Hello Kitty, Kuromi, Totoro, anime...'
                    : 'Buscar Pokémon (ditto, mew, lucario...)'
                }
                className="h-10 w-full rounded-full bg-transparent pr-3 pl-9 text-xs outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching || !query.trim()}
              className="accent-btn h-10 rounded-full px-4 text-xs font-semibold disabled:opacity-45"
            >
              {searching ? '...' : 'Buscar'}
            </button>
          </div>

          {source === 'giphy' && (
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {GIPHY_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    void runGiphySearch(chip);
                  }}
                  className="subtle-surface shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold capitalize opacity-80 hover:opacity-100"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </form>
      )}

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {/* Resultados animados transparentes de GIPHY */}
      {source === 'giphy' && giphyResults.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {giphyResults.map((item) => {
            const active = current?.id === `giphy-${item.id}`;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectGiphyMascot(item)}
                className={`subtle-surface flex flex-col items-center gap-1 rounded-2xl p-2 text-center transition active:scale-95 ${
                  active ? 'ring-2 ring-amber-500' : 'hover:brightness-95'
                }`}
              >
                <img
                  src={item.previewUrl}
                  alt={item.title}
                  className="h-14 w-14 object-contain"
                />
                <span className="line-clamp-1 text-[10px] font-medium opacity-70">{item.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Galería rápida integrada (Pixel-Art Snoopy/Sanrio + Pokémon Gen 5) */}
      <div className="space-y-2">
        <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
          <Sparkles className="h-3 w-3" /> Mascotas integradas
        </span>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_TAMAGOTCHIS.map((pet) => {
            const active = current?.id === pet.id;
            const previewUrl = style === 'pixel' ? pet.pixelUrl : pet.model3dUrl;
            return (
              <button
                key={pet.id}
                type="button"
                onClick={() =>
                  onSelect({
                    ...pet,
                    style,
                    roamEnabled: current?.roamEnabled ?? true,
                  })
                }
                className={`subtle-surface flex flex-col items-center gap-1.5 rounded-2xl p-2.5 text-center transition active:scale-95 ${
                  active ? 'ring-2 ring-amber-500' : 'hover:brightness-95'
                }`}
              >
                {pet.spriteId ? (
                  <PixelMascotSprite spriteId={pet.spriteId} className="h-12 w-12" />
                ) : (
                  <img
                    src={previewUrl}
                    alt={pet.name}
                    style={style === 'pixel' ? { imageRendering: 'pixelated' } : undefined}
                    className="h-12 w-12 object-contain"
                  />
                )}
                <span className="text-[11px] font-semibold">{pet.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
