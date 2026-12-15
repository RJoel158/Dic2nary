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

  // Motor de caminata horizontal (patrulla estilo Pokédex / Shimeji)
  const [xPct, setXPct] = useState(82);
  const [facingRight, setFacingRight] = useState(false);
  const [isWalking, setIsWalking] = useState(false);

  const lastSeenMsgId = useRef<string | undefined>(mascot?.lastMessage?.id);
  const otherUser = users[activeUserId === 'user_a' ? 'user_b' : 'user_a'];

  const happiness = mascot?.happiness ?? 85;
  const energy = mascot?.energy ?? 80;

  // Mascota dedicada (independiente del tema) o fallback al personaje del tema
  const dedicatedPet = mascot?.pet;
  const themeMode = theme?.displayMode ?? 'both';
  const showBackdrop = Boolean(theme) && (themeMode === 'both' || themeMode === 'backdrop');
  const showMascot =
    Boolean(dedicatedPet) || (Boolean(theme) && (themeMode === 'both' || themeMode === 'mascot'));

  const petName = dedicatedPet?.name || theme?.name || 'Tamagotchi';
  const isPixelArt = dedicatedPet ? dedicatedPet.style === 'pixel' : false;
  const mascotSrc = dedicatedPet
    ? dedicatedPet.style === 'pixel'
      ? dedicatedPet.pixelUrl
      : dedicatedPet.model3dUrl
    : theme?.mascotUrl || theme?.imageUrl;
  const backdropSrc = theme?.backdropUrl || theme?.imageUrl;
  const isGif = Boolean(mascotSrc?.toLowerCase().endsWith('.gif'));
  const roamEnabled = dedicatedPet ? dedicatedPet.roamEnabled : false;

  // Patrulla automática cuando la mascota tiene caminata activa
  useEffect(() => {
    if (!showMascot || !roamEnabled || widgetOpen) {
      setIsWalking(false);
      return;
    }

    const interval = window.setInterval(() => {
      setXPct((prev) => {
        const target = Math.round(14 + Math.random() * 72);
        if (Math.abs(target - prev) < 10) return prev;
        setFacingRight(target > prev);
        setIsWalking(true);
        window.setTimeout(() => setIsWalking(false), 2600);
        return target;
      });
    }, 5200);

    return () => window.clearInterval(interval);
  }, [showMascot, roamEnabled, widgetOpen]);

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
        `${petName} · ${sender.name}`,
        msg.text,
        mascotSrc || '/icon-192.png'
      );
    }

    const hopTimer = window.setTimeout(() => setHopping(false), 620);
    const bubbleTimer = window.setTimeout(() => setBubble(null), 6500);
    return () => {
      window.clearTimeout(hopTimer);
      window.clearTimeout(bubbleTimer);
    };
  }, [mascot?.lastMessage, activeUserId, users, petName, mascotSrc]);

  if (!showBackdrop && !showMascot) return null;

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
      {/* 1. FONDO ATMOSFÉRICO DEL TEMA DE PERSONAJE */}
      {showBackdrop && theme && (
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

      {/* 2. PANEL WIDGET TAMAGOTCHI CENTRADO AL ABRIR */}
      {showMascot && widgetOpen && (
        <div
          onClick={() => setWidgetOpen(false)}
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/25 px-4 pb-24 backdrop-blur-[1px] sm:items-end sm:justify-end sm:pb-24 sm:pr-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-surface animate-sheet-up w-full max-w-[310px] rounded-[28px] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span className="font-heading truncate text-sm font-bold">{petName}</span>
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

            {mascot?.lastMessage && (
              <div className="subtle-surface mb-3 rounded-2xl px-3 py-2 text-xs">
                <span className="font-bold">
                  {users[mascot.lastMessage.from].avatar} {users[mascot.lastMessage.from].name}:
                </span>{' '}
                <span className="opacity-85">{mascot.lastMessage.text}</span>
              </div>
            )}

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
        </div>
      )}

      {/* 3. MASCOTA PIXEL-ART / 3D QUE CAMINA POR LA PANTALLA */}
      {showMascot && (
        <div
          style={{
            left: roamEnabled ? `${xPct}%` : 'calc(100% - 3.5rem)',
            transition: roamEnabled ? 'left 2600ms linear' : undefined,
          }}
          className="fixed bottom-20 z-30 flex -translate-x-1/2 flex-col items-center sm:bottom-6"
        >
          {!widgetOpen && bubble && (
            <button
              type="button"
              onClick={handleOpenWidget}
              className="glass-dock animate-sheet-up mb-1.5 max-w-[220px] rounded-2xl px-3 py-1.5 text-center text-[11px] font-semibold leading-snug shadow-lg"
            >
              {bubble}
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenWidget}
            title={`${petName} (Tamagotchi) — Toca para interactuar`}
            aria-label={`Tamagotchi ${petName}`}
            className={`relative flex items-center justify-center focus:outline-none ${
              hopping ? 'animate-mascot-hop' : isWalking ? '' : 'animate-mascot-bob'
            }`}
          >
            {unread && (
              <span className="absolute -top-1 -right-1 z-10 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-4 w-4 rounded-full bg-rose-500 ring-2 ring-white" />
              </span>
            )}

            {mascotSrc ? (
              isGif || isPixelArt ? (
                <img
                  src={mascotSrc}
                  alt={petName}
                  style={{
                    imageRendering: isPixelArt ? 'pixelated' : 'auto',
                    transform: facingRight ? 'scaleX(-1)' : 'scaleX(1)',
                  }}
                  className="sticker-cutout h-16 w-16 object-contain sm:h-18 sm:w-18"
                />
              ) : (
                <img
                  src={mascotSrc}
                  alt={petName}
                  className="sticker-image-cutout h-14 w-14 rounded-full bg-white/90 object-cover sm:h-16 sm:w-16"
                />
              )
            ) : (
              <span className="glass-dock flex h-14 w-14 items-center justify-center rounded-full text-3xl shadow-lg">
                {theme?.badgeEmoji || '✨'}
              </span>
            )}
          </button>
        </div>
      )}
    </>
  );
};
