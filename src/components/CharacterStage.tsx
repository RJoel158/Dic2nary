import React, { useEffect, useRef, useState } from 'react';
import { Cookie, Heart, Send, Sparkles, X, Zap } from 'lucide-react';
import { setPwaBadge, showMascotNotification } from '../lib/notifications';
import type { CharacterTheme, MascotState, UserId, UserProfile } from '../types';

interface CharacterStageProps {
  theme?: CharacterTheme;
  mascot?: MascotState;
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  onPet: () => void;
  onFeed: () => void;
  onSendMessage: (text: string) => void;
}

export const CharacterStage: React.FC<CharacterStageProps> = ({
  theme,
  mascot,
  users,
  activeUserId,
  onPet,
  onFeed,
  onSendMessage,
}) => {
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [hopping, setHopping] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);
  const [draft, setDraft] = useState('');

  const lastSeenMsgId = useRef<string | undefined>(mascot?.lastMessage?.id);
  const otherUser = users[activeUserId === 'user_a' ? 'user_b' : 'user_a'];

  const happiness = mascot?.happiness ?? 85;
  const energy = mascot?.energy ?? 80;

  // Detectar mensajes entrantes en tiempo real de la otra persona
  useEffect(() => {
    const msg = mascot?.lastMessage;
    if (!msg || msg.id === lastSeenMsgId.current) return;
    lastSeenMsgId.current = msg.id;

    const sender = users[msg.from];
    setHopping(true);
    setBubble(`${sender.avatar} ${sender.name}: “${msg.text}”`);

    if (msg.from !== activeUserId) {
      setUnread(true);
      setPwaBadge(1);
      void showMascotNotification(
        `${theme?.name || 'Dic2nary'} · ${sender.name}`,
        msg.text,
        theme?.mascotUrl || theme?.imageUrl || '/icon-192.png'
      );
    }

    const hopTimer = window.setTimeout(() => setHopping(false), 620);
    const bubbleTimer = window.setTimeout(() => setBubble(null), 6500);
    return () => {
      window.clearTimeout(hopTimer);
      window.clearTimeout(bubbleTimer);
    };
  }, [mascot?.lastMessage, activeUserId, users, theme]);

  if (!theme) return null;

  const mode = theme.displayMode ?? 'both';
  const showBackdrop = mode === 'both' || mode === 'backdrop';
  const showMascot = mode === 'both' || mode === 'mascot';
  const mascotSrc = theme.mascotUrl || theme.imageUrl;
  const backdropSrc = theme.backdropUrl || theme.imageUrl;
  const isGif = Boolean(mascotSrc?.toLowerCase().endsWith('.gif'));

  const handleOpenWidget = () => {
    setHopping(true);
    setUnread(false);
    setPwaBadge(0);
    setWidgetOpen((v) => !v);
    window.setTimeout(() => setHopping(false), 500);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft('');
    setHopping(true);
    window.setTimeout(() => setHopping(false), 500);
  };

  return (
    <>
      {/* 1. FONDO ATMOSFÉRICO INTEGRADO AL PAPEL */}
      {showBackdrop && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-25"
            style={{ backgroundColor: theme.accent }}
          />
          <div
            className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-20"
            style={{ backgroundColor: theme.accentSecondary || theme.accent }}
          />

          {backdropSrc &&
            (theme.source === 'anime' ? (
              <div className="absolute top-0 right-0 left-0 h-64 overflow-hidden">
                <img
                  src={backdropSrc}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-cover opacity-[0.18]"
                  style={{
                    maskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 100%)',
                  }}
                />
              </div>
            ) : (
              <img
                src={backdropSrc}
                alt=""
                aria-hidden="true"
                className={`absolute -right-8 top-16 h-64 w-64 object-contain opacity-[0.12] sm:right-6 sm:h-80 sm:w-80 ${
                  theme.darkMode ? 'brightness-110' : 'mix-blend-multiply'
                }`}
              />
            ))}
        </div>
      )}

      {/* 2. MASCOTA TAMAGOTCHI INTERACTIVA EN TIEMPO REAL */}
      {showMascot && (
        <div className="fixed right-3 bottom-22 z-30 flex flex-col items-end sm:right-6 sm:bottom-8">
          {/* Panel Widget Tamagotchi abierto */}
          {widgetOpen && (
            <div className="card-surface animate-sheet-up mb-3 w-[290px] rounded-[26px] p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span className="font-heading truncate text-sm font-bold">{theme.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setWidgetOpen(false)}
                  className="rounded-full p-1 opacity-60 hover:bg-black/10 hover:opacity-100"
                  aria-label="Cerrar Tamagotchi"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Barras Tamagotchi: Felicidad y Energía */}
              <div className="mb-3 space-y-2">
                <div className="flex items-center gap-2 text-[11px]">
                  <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full rounded-full bg-rose-500 transition-all duration-300"
                      style={{ width: `${happiness}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-bold opacity-65">{happiness}%</span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <Zap className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${energy}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-bold opacity-65">{energy}%</span>
                </div>
              </div>

              {/* Botones rápidos de cuidado */}
              <div className="mb-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onPet();
                    setHopping(true);
                    window.setTimeout(() => setHopping(false), 500);
                  }}
                  className="subtle-surface inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition active:scale-95"
                >
                  <Heart className="h-3.5 w-3.5 text-rose-500" />
                  Acariciar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFeed();
                    setHopping(true);
                    window.setTimeout(() => setHopping(false), 500);
                  }}
                  className="subtle-surface inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition active:scale-95"
                >
                  <Cookie className="h-3.5 w-3.5 text-amber-600" />
                  Snack
                </button>
              </div>

              {/* Último mensaje recibido en el Tamagotchi */}
              {mascot?.lastMessage && (
                <div className="subtle-surface mb-3 rounded-2xl px-3 py-2 text-xs">
                  <span className="font-bold">
                    {users[mascot.lastMessage.from].avatar} {users[mascot.lastMessage.from].name}:
                  </span>{' '}
                  <span className="opacity-85">{mascot.lastMessage.text}</span>
                </div>
              )}

              {/* Enviar mensaje en tiempo real a través del Tamagotchi */}
              <form onSubmit={handleSend} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Dile algo a ${otherUser.name}...`}
                  className="subtle-surface h-9 flex-1 rounded-full px-3 text-xs outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="accent-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
                  aria-label="Enviar mensaje por la mascota"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* Globito de mensaje en vivo cuando está cerrado */}
          {!widgetOpen && bubble && (
            <button
              type="button"
              onClick={handleOpenWidget}
              className="glass-dock animate-sheet-up mb-2 max-w-[230px] rounded-2xl rounded-br-sm px-3.5 py-2 text-left text-xs font-semibold leading-snug shadow-lg"
            >
              {bubble}
            </button>
          )}

          {/* Botón de la mascota animada */}
          <button
            type="button"
            onClick={handleOpenWidget}
            title={`${theme.name} (Tamagotchi) — Toca para interactuar`}
            aria-label={`Tamagotchi ${theme.name}`}
            className={`group relative flex items-center justify-center transition focus:outline-none ${
              hopping ? 'animate-mascot-hop' : 'animate-mascot-bob'
            }`}
          >
            {unread && (
              <span className="absolute -top-1 -right-1 z-10 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-4 w-4 rounded-full bg-rose-500 ring-2 ring-white" />
              </span>
            )}

            {mascotSrc ? (
              isGif ? (
                <img
                  src={mascotSrc}
                  alt={theme.name}
                  className="sticker-cutout h-16 w-16 object-contain sm:h-20 sm:w-20"
                />
              ) : (
                <img
                  src={mascotSrc}
                  alt={theme.name}
                  className="sticker-image-cutout h-14 w-14 rounded-full bg-white/90 object-cover sm:h-16 sm:w-16"
                />
              )
            ) : (
              <span className="glass-dock flex h-14 w-14 items-center justify-center rounded-full text-3xl shadow-lg">
                {theme.badgeEmoji || '✨'}
              </span>
            )}
          </button>
        </div>
      )}
    </>
  );
};
