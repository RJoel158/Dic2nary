import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, RefreshCw, Sparkles, Users, X } from 'lucide-react';
import {
  fetchRandomHearMeOutBatch,
  type HearMeOutCandidate,
} from '../lib/hearMeOutCatalog';
import { hapticLight, hapticMedium, hapticSuccess } from '../lib/haptics';
import type {
  HearMeOutCategory,
  HearMeOutItem,
  HearMeOutVote,
  UserId,
  UserProfile,
} from '../types';

interface HearMeOutGameProps {
  items: HearMeOutItem[];
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  onVote: (candidate: HearMeOutCandidate, vote: HearMeOutVote, note?: string) => void;
}

const CATEGORIES: { id: HearMeOutCategory; label: string }[] = [
  { id: 'mixed', label: 'Mixto' },
  { id: 'anime', label: 'Anime' },
  { id: 'cartoon', label: 'Caricaturas' },
  { id: 'celeb', label: 'Famosos' },
];

export const HearMeOutGame: React.FC<HearMeOutGameProps> = ({
  items,
  users,
  activeUserId,
  onVote,
}) => {
  const otherUserId: UserId = activeUserId === 'user_a' ? 'user_b' : 'user_a';
  const otherUser = users[otherUserId];

  const [view, setView] = useState<'play' | 'results'>('play');
  const [category, setCategory] = useState<HearMeOutCategory>('mixed');
  const [deck, setDeck] = useState<HearMeOutCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [matchBanner, setMatchBanner] = useState<string | null>(null);

  // Gesto swipe izquierda (Pass) / derecha (Smash)
  const dragStartX = useRef<number | null>(null);
  const [swipeX, setSwipeX] = useState(0);

  const votedByMeIds = useMemo(
    () => new Set(items.filter((i) => i.votes[activeUserId]).map((i) => i.id)),
    [items, activeUserId]
  );

  // Primero mostramos personajes que la otra persona YA votó pero tú todavía no
  const pendingFromOther = useMemo<HearMeOutCandidate[]>(
    () =>
      items
        .filter((i) => i.votes[otherUserId] && !i.votes[activeUserId])
        .map((i) => ({
          id: i.id,
          name: i.name,
          subtitle: i.subtitle,
          imageUrl: i.imageUrl,
          category: i.category,
        })),
    [items, otherUserId, activeUserId]
  );

  const loadMore = useCallback(
    async (cat: HearMeOutCategory, replace = false) => {
      setLoading(true);
      try {
        const exclude = new Set<string>([...votedByMeIds, ...(replace ? [] : deck.map((d) => d.id))]);
        const batch = await fetchRandomHearMeOutBatch(cat, exclude);
        setDeck((prev) => (replace ? batch : [...prev, ...batch]));
      } finally {
        setLoading(false);
      }
    },
    [votedByMeIds, deck]
  );

  useEffect(() => {
    void loadMore(category, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const currentCandidate: HearMeOutCandidate | null = useMemo(() => {
    if (pendingFromOther.length > 0) return pendingFromOther[0];
    return deck.find((d) => !votedByMeIds.has(d.id)) ?? null;
  }, [pendingFromOther, deck, votedByMeIds]);

  const otherAlreadyVoted = currentCandidate
    ? Boolean(items.find((i) => i.id === currentCandidate.id)?.votes[otherUserId])
    : false;

  // Precargar más cuando quedan pocos en el mazo
  useEffect(() => {
    const remaining = deck.filter((d) => !votedByMeIds.has(d.id)).length;
    if (view === 'play' && !loading && remaining <= 2 && pendingFromOther.length === 0) {
      void loadMore(category, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [votedByMeIds.size, deck.length, view]);

  const commitVote = (vote: HearMeOutVote) => {
    if (!currentCandidate) return;
    const existing = items.find((i) => i.id === currentCandidate.id);
    const isMatch = vote === 'smash' && existing?.votes[otherUserId] === 'smash';

    if (isMatch) {
      hapticSuccess();
      setMatchBanner(`🔥 ¡MATCH! Los dos smashearon a ${currentCandidate.name}`);
      window.setTimeout(() => setMatchBanner(null), 3000);
    } else if (vote === 'smash') {
      hapticMedium();
    } else {
      hapticLight();
    }

    onVote(currentCandidate, vote, vote === 'smash' ? noteDraft : undefined);
    setNoteDraft('');
    setSwipeX(0);
    setDeck((prev) => prev.filter((d) => d.id !== currentCandidate.id));
  };

  // Estadísticas de resultados
  const matches = useMemo(
    () => items.filter((i) => i.votes.user_a === 'smash' && i.votes.user_b === 'smash'),
    [items]
  );
  const smashesA = useMemo(
    () => items.filter((i) => i.votes.user_a === 'smash'),
    [items]
  );
  const smashesB = useMemo(
    () => items.filter((i) => i.votes.user_b === 'smash'),
    [items]
  );
  const totalSmashes = useMemo(
    () => items.filter((i) => i.votes.user_a === 'smash' || i.votes.user_b === 'smash').length,
    [items]
  );

  return (
    <div className="space-y-4">
      {/* Barra compacta: Jugar vs Resultados + categorías */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="subtle-surface inline-flex rounded-full p-0.5">
          <button
            type="button"
            onClick={() => setView('play')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              view === 'play' ? 'accent-btn' : 'opacity-70 hover:opacity-100'
            }`}
          >
            Jugar
          </button>
          <button
            type="button"
            onClick={() => setView('results')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              view === 'results' ? 'accent-btn' : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Resultados
            {totalSmashes > 0 && (
              <span className="rounded-full bg-black/15 px-1.5 text-[10px]">{totalSmashes}</span>
            )}
          </button>
        </div>

        {view === 'play' && (
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  category === c.id ? 'accent-soft-badge' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {matchBanner && (
        <div className="accent-btn animate-sheet-up rounded-2xl px-4 py-2.5 text-center text-xs font-bold shadow-md">
          {matchBanner}
        </div>
      )}

      {/* MODO JUGAR: TARJETA SWIPE SMASH OR PASS */}
      {view === 'play' && (
        <div className="mx-auto max-w-sm space-y-3.5">
          {currentCandidate ? (
            <>
              <div
                onTouchStart={(e) => {
                  dragStartX.current = e.touches[0].clientX;
                }}
                onTouchMove={(e) => {
                  if (dragStartX.current === null) return;
                  setSwipeX(e.touches[0].clientX - dragStartX.current);
                }}
                onTouchEnd={() => {
                  if (swipeX > 85) {
                    commitVote('smash');
                  } else if (swipeX < -85) {
                    commitVote('pass');
                  } else {
                    setSwipeX(0);
                  }
                  dragStartX.current = null;
                }}
                style={{
                  transform: `translateX(${swipeX}px) rotate(${swipeX * 0.035}deg)`,
                  transition: dragStartX.current === null ? 'transform 220ms ease-out' : 'none',
                }}
                className="subtle-surface relative aspect-[4/5] max-h-[310px] w-full overflow-hidden rounded-[28px] shadow-lg select-none sm:max-h-[375px]"
              >
                <img
                  src={currentCandidate.imageUrl}
                  alt={currentCandidate.name}
                  className="h-full w-full object-cover object-top"
                  draggable={false}
                />

                {/* Sello dinámico al deslizar */}
                {swipeX > 35 && (
                  <span className="absolute top-5 left-5 -rotate-12 rounded-xl border-2 border-emerald-400 bg-emerald-500/85 px-3 py-1 text-sm font-black tracking-wider text-white">
                    SMASH 🔥
                  </span>
                )}
                {swipeX < -35 && (
                  <span className="absolute top-5 right-5 rotate-12 rounded-xl border-2 border-rose-400 bg-rose-500/85 px-3 py-1 text-sm font-black tracking-wider text-white">
                    PASS
                  </span>
                )}

                {otherAlreadyVoted && (
                  <span className="absolute top-3.5 right-3.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                    👀 {otherUser.name} ya votó
                  </span>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 pt-14 text-white">
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-xs">
                    {currentCandidate.category === 'anime'
                      ? 'Anime'
                      : currentCandidate.category === 'cartoon'
                        ? 'Caricatura'
                        : 'Famoso'}
                  </span>
                  <h2 className="font-heading mt-1.5 text-2xl font-bold leading-tight">
                    {currentCandidate.name}
                  </h2>
                  <p className="mt-0.5 line-clamp-1 text-xs text-white/80">
                    {currentCandidate.subtitle}
                  </p>
                </div>
              </div>

              {/* Justificación opcional (estilo "Hear me out") */}
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Justifica tu “hear me out” (opcional)..."
                className="w-full rounded-2xl border ink-border bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-amber-600"
              />

              {/* Botones táctiles Pass / Smash */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => commitVote('pass')}
                  className="subtle-surface inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold transition active:scale-95"
                >
                  <X className="h-5 w-5 text-rose-500" />
                  Pass
                </button>
                <button
                  type="button"
                  onClick={() => commitVote('smash')}
                  className="accent-btn inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold shadow-md"
                >
                  <Flame className="h-5 w-5" />
                  Smash
                </button>
              </div>
            </>
          ) : (
            <div className="subtle-surface flex flex-col items-center justify-center space-y-3 rounded-3xl py-16 text-center">
              <Sparkles className="h-7 w-7 opacity-55" />
              <p className="text-sm font-semibold">
                {loading ? 'Buscando personajes random...' : 'Se acabó esta tanda'}
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={() => void loadMore(category, true)}
                className="accent-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Traer más personajes
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODO RESULTADOS: A QUIÉN SMASHEÓ CADA QUIEN */}
      {view === 'results' && (
        <div className="space-y-6 pb-4">
          {totalSmashes === 0 ? (
            <div className="subtle-surface rounded-3xl py-12 text-center">
              <p className="font-heading text-xl font-bold">Aún sin smashes</p>
              <p className="mt-1 text-xs opacity-65">
                Voten algunos personajes para descubrir los “hear me out” de cada uno.
              </p>
            </div>
          ) : (
            <>
              {/* Matches de ambos */}
              {matches.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-60">
                    🔥 Matches ({matches.length})
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {matches.map((item) => (
                      <div key={item.id} className="subtle-surface overflow-hidden rounded-2xl">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-28 w-full object-cover object-top"
                        />
                        <div className="p-2.5">
                          <p className="truncate text-xs font-bold">{item.name}</p>
                          <p className="truncate text-[10px] opacity-60">{item.subtitle}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Lista individual por persona */}
              {(
                [
                  { uid: 'user_a' as UserId, list: smashesA },
                  { uid: 'user_b' as UserId, list: smashesB },
                ] as const
              ).map(({ uid, list }) => {
                const u = users[uid];
                return (
                  <section key={uid} className="space-y-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-60">
                      {u.avatar} Smash de {u.name} ({list.length})
                    </h3>
                    {list.length === 0 ? (
                      <p className="text-xs opacity-55">Todavía no ha dicho Smash a nadie.</p>
                    ) : (
                      <div className="space-y-2">
                        {list.map((item) => (
                          <div
                            key={`${uid}-${item.id}`}
                            className="subtle-surface flex items-center gap-3 rounded-2xl p-2"
                          >
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="h-12 w-12 shrink-0 rounded-xl object-cover object-top"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold">{item.name}</p>
                              <p className="truncate text-[11px] opacity-60">{item.subtitle}</p>
                              {item.notes?.[uid] && (
                                <p className="mt-0.5 line-clamp-2 text-[11px] italic opacity-85">
                                  “{item.notes[uid]}”
                                </p>
                              )}
                            </div>
                            {item.votes[uid === 'user_a' ? 'user_b' : 'user_a'] === 'smash' && (
                              <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                                Match 🔥
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );
};
