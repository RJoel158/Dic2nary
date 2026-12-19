import React, { useMemo, useRef, useState } from 'react';
import {
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Search,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import { hapticLight } from '../lib/haptics';
import type { UserId, UserProfile, WordEntry } from '../types';

const ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '#',
];

interface DictionaryViewProps {
  words: WordEntry[];
  users: Record<UserId, UserProfile>;
  onSelectWord: (wordId: string) => void;
  onAddWord: () => void;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({
  words,
  users,
  onSelectWord,
  onAddWord,
}) => {
  const [query, setQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState<'ALL' | UserId>('ALL');
  const [mediaFilter, setMediaFilter] = useState<'ALL' | 'fav' | 'photo' | 'audio'>('ALL');
  const [filterOpen, setFilterOpen] = useState(false);
  const [scrubLetter, setScrubLetter] = useState<string | null>(null);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const activeFiltersCount = (authorFilter !== 'ALL' ? 1 : 0) + (mediaFilter !== 'ALL' ? 1 : 0);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return words
      .filter((w) => {
        if (authorFilter !== 'ALL' && w.authorId !== authorFilter) return false;
        if (mediaFilter === 'fav' && !w.favorite) return false;
        if (mediaFilter === 'photo' && !w.imageUrl) return false;
        if (mediaFilter === 'audio' && !w.voiceNoteUrl) return false;
        if (!q) return true;
        return (
          w.term.toLowerCase().includes(q) ||
          w.definition.toLowerCase().includes(q) ||
          w.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.term.localeCompare(b.term, 'es'));
  }, [words, query, authorFilter, mediaFilter]);

  const groupedByLetter = useMemo(() => {
    const map = new Map<string, WordEntry[]>();
    for (const w of filteredWords) {
      const list = map.get(w.letter) ?? [];
      list.push(w);
      map.set(w.letter, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b, 'es'));
  }, [filteredWords]);

  const availableLetters = useMemo(() => new Set(groupedByLetter.map(([l]) => l)), [groupedByLetter]);

  const jumpToLetter = (letter: string) => {
    setActiveLetter(letter);
    const el = document.getElementById(`dict-letter-${letter}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRailScrub = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (clientY - rect.top) / rect.height));
    const idx = Math.floor(ratio * ALPHABET.length);
    const letter = ALPHABET[idx];
    if (!letter) return;

    setScrubLetter(letter);
    if (availableLetters.has(letter)) {
      jumpToLetter(letter);
    }
  };

  return (
    <div className="animate-page-enter relative pr-7 sm:pr-10">
      {/* Cabecera tipográfica directa sobre el papel */}
      <div className="space-y-4 pb-5 border-b ink-divider">
        <div className="flex items-baseline justify-between">
          <h1 className="font-heading text-4xl font-bold tracking-tight">Diccionario</h1>
          <span className="text-xs font-medium opacity-55">
            {filteredWords.length} {filteredWords.length === 1 ? 'entrada' : 'entradas'}
          </span>
        </div>

        {/* Buscador limpio + un solo botón discreto de filtros */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 opacity-45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar palabra, definición o #tag..."
              className="w-full border-b ink-divider bg-transparent py-2 pr-7 pl-7 text-sm outline-none placeholder:opacity-45 focus:border-amber-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-0 -translate-y-1/2 p-1 opacity-55 hover:opacity-100"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              hapticLight();
              setFilterOpen((v) => !v);
            }}
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition active:scale-95 ${
              filterOpen || activeFiltersCount > 0 ? 'accent-soft-badge' : 'subtle-surface opacity-75 hover:opacity-100'
            }`}
            aria-label="Filtros"
            title="Filtrar diccionario"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFiltersCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Panel compacto de filtros (oculto por defecto para máxima limpieza) */}
        {filterOpen && (
          <div className="subtle-surface animate-sheet-up space-y-2.5 rounded-2xl p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'Todas' },
                  { id: 'fav', label: 'Favoritas' },
                  { id: 'photo', label: 'Con foto' },
                  { id: 'audio', label: 'Con audio' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    hapticLight();
                    setMediaFilter(item.id);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    mediaFilter === item.id ? 'accent-btn' : 'card-surface opacity-75 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t ink-divider pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAuthorFilter('ALL')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    authorFilter === 'ALL' ? 'accent-btn' : 'card-surface opacity-75'
                  }`}
                >
                  Ambos
                </button>
                {(['user_a', 'user_b'] as UserId[]).map((uid) => {
                  const u = users[uid];
                  const active = authorFilter === uid;
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => setAuthorFilter(active ? 'ALL' : uid)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        active ? 'accent-btn' : 'card-surface opacity-75'
                      }`}
                    >
                      <span>{u.avatar}</span>
                      <span>{u.name}</span>
                    </button>
                  );
                })}
              </div>

              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthorFilter('ALL');
                    setMediaFilter('ALL');
                  }}
                  className="text-[11px] font-semibold underline opacity-65 hover:opacity-100"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Contenido continuo de libro (entradas separadas por líneas finas de tinta) */}
      {groupedByLetter.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <p className="font-heading text-2xl font-bold">Sin resultados</p>
          <p className="text-sm opacity-65">Prueba otro filtro o registra esta palabra ahora.</p>
          <button
            type="button"
            onClick={onAddWord}
            className="accent-btn mt-2 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Agregar palabra
          </button>
        </div>
      ) : (
        <div className="divide-y ink-divider">
          {groupedByLetter.map(([letter, entries]) => (
            <section
              key={letter}
              id={`dict-letter-${letter}`}
              className="scroll-mt-20 py-6 first:pt-5"
            >
              {/* Capitular de letra del diccionario */}
              <div className="mb-3 flex items-baseline gap-2">
                <span
                  className="font-heading text-4xl font-bold leading-none"
                  style={{ color: 'var(--accent)' }}
                >
                  {letter}
                </span>
                <span className="text-[11px] font-medium opacity-45">
                  ({entries.length})
                </span>
              </div>

              {/* Entradas limpias directo sobre el papel */}
              <div className="divide-y ink-divider">
                {entries.map((word) => {
                  const author = users[word.authorId];
                  const notesCount = word.counterDefinitions.length + word.marginNotes.length;
                  return (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => onSelectWord(word.id)}
                      className="group block w-full py-4 text-left transition active:opacity-70"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <h3 className="font-heading text-xl font-bold group-hover:underline sm:text-2xl">
                              {word.term}
                            </h3>
                            <span className="text-xs italic opacity-55">{word.partOfSpeech}</span>
                            {word.favorite && (
                              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                            )}
                          </div>

                          <p className="mt-1 text-sm leading-relaxed opacity-85 line-clamp-2">
                            {word.definition}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] opacity-55">
                            <span>
                              {author.avatar} {author.name}
                            </span>
                            {word.voiceNoteUrl && (
                              <span className="inline-flex items-center gap-1">
                                <Volume2 className="h-3 w-3" /> Voz
                              </span>
                            )}
                            {word.imageUrl && (
                              <span className="inline-flex items-center gap-1">
                                <ImageIcon className="h-3 w-3" /> Foto
                              </span>
                            )}
                            {notesCount > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" /> {notesCount}
                              </span>
                            )}
                          </div>
                        </div>

                        {word.imageUrl && (
                          <img
                            src={word.imageUrl}
                            alt={word.term}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-xs"
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* BARRA VERTICAL DE LETRAS A LA DERECHA (tocar o arrastrar el dedo letra a letra) */}
      <div
        ref={railRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handleRailScrub(e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0 || scrubLetter !== null) {
            handleRailScrub(e.clientY);
          }
        }}
        onPointerUp={() => setScrubLetter(null)}
        onPointerCancel={() => setScrubLetter(null)}
        className="fixed top-1/2 right-1.5 z-30 flex -translate-y-1/2 touch-none flex-col items-center rounded-full py-1.5 select-none sm:right-3"
        aria-label="Índice alfabético A-Z"
      >
        {ALPHABET.map((letter) => {
          const has = availableLetters.has(letter);
          const isActive = scrubLetter === letter || activeLetter === letter;
          return (
            <button
              key={letter}
              type="button"
              onClick={() => has && jumpToLetter(letter)}
              className={`flex h-[18px] w-6 items-center justify-center rounded-full text-[10px] font-bold leading-none transition sm:h-5 ${
                isActive
                  ? 'scale-125'
                  : has
                    ? 'opacity-85 hover:scale-125'
                    : 'opacity-25'
              }`}
              style={isActive ? { color: 'var(--accent)' } : undefined}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Burbuja flotante grande cuando arrastras por el índice derecho */}
      {scrubLetter && (
        <div
          className="accent-btn pointer-events-none fixed top-1/2 right-12 z-40 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl font-heading text-3xl font-bold shadow-xl"
        >
          {scrubLetter}
        </div>
      )}
    </div>
  );
};
