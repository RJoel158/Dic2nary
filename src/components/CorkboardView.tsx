import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Dice5,
  Plus,
  RefreshCw,
  Share2,
  Sticker,
  Trash2,
  X,
} from 'lucide-react';
import { WEEKLY_PROMPTS } from '../data/themes';
import { buildInviteUrl } from '../lib/supabase';
import type {
  PlacedSticker,
  PostIt,
  PostItColor,
  StickerAsset,
  ThemeConfig,
  UserId,
  UserProfile,
  WordEntry,
} from '../types';
import { DoodlePad } from './DoodlePad';
import { StickerLayer } from './StickerLayer';
import { UserAvatar } from './UserAvatar';

interface CorkboardViewProps {
  theme: ThemeConfig;
  spaceId?: string | null;
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  words: WordEntry[];
  postIts: PostIt[];
  doodleDataUrl?: string;
  weeklyPromptIndex: number;
  stickerLibrary: StickerAsset[];
  corkboardStickers: PlacedSticker[];
  onUpdateMood: (userId: UserId, moodEmoji: string, moodText: string) => void;
  onUpdateNickname: (userId: UserId, nickname?: string) => void;
  onAddPostIt: (text: string, color: PostItColor) => void;
  onDeletePostIt: (id: string) => void;
  onSaveDoodle: (dataUrl?: string) => void;
  onNextPrompt: () => void;
  onOpenWord: (wordId: string) => void;
  onQuickAddWord: () => void;
  onGoDictionary: () => void;
  onPlaceSticker: (assetId: string) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemoveSticker: (id: string) => void;
}

const STEPS = [
  { id: 0, label: 'Portada' },
  { id: 1, label: 'Recuerdo' },
  { id: 2, label: 'Notas' },
  { id: 3, label: 'Garabato' },
];

const POSTIT_STYLES: Record<PostItColor, string> = {
  yellow: 'bg-amber-100/95 text-amber-950 border-amber-300/70',
  pink: 'bg-pink-100/95 text-pink-950 border-pink-300/70',
  mint: 'bg-emerald-100/95 text-emerald-950 border-emerald-300/70',
  sky: 'bg-sky-100/95 text-sky-950 border-sky-300/70',
  lavender: 'bg-violet-100/95 text-violet-950 border-violet-300/70',
};

const MOOD_EMOJIS = ['☕', '✨', '🔥', '😴', '🤣', '🎧', '🌧️', '🍕', '🫶'];

export const CorkboardView: React.FC<CorkboardViewProps> = ({
  theme,
  spaceId,
  users,
  activeUserId,
  words,
  postIts,
  doodleDataUrl,
  weeklyPromptIndex,
  stickerLibrary,
  corkboardStickers,
  onUpdateMood,
  onUpdateNickname,
  onAddPostIt,
  onDeletePostIt,
  onSaveDoodle,
  onNextPrompt,
  onOpenWord,
  onQuickAddWord,
  onPlaceSticker,
  onUpdateSticker,
  onRemoveSticker,
}) => {
  const [step, setStep] = useState(0);
  const [editStickers, setEditStickers] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [moodSheetOpen, setMoodSheetOpen] = useState(false);
  const [nicknameSheetOpen, setNicknameSheetOpen] = useState(false);
  const [noteSheetOpen, setNoteSheetOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState<PostItColor>('yellow');

  const activeUser = users[activeUserId];
  const otherUserId: UserId = activeUserId === 'user_a' ? 'user_b' : 'user_a';
  const otherUser = users[otherUserId];
  const [moodEmojiDraft, setMoodEmojiDraft] = useState(activeUser.moodEmoji);
  const [moodTextDraft, setMoodTextDraft] = useState(activeUser.moodText);
  const [nicknameDraft, setNicknameDraft] = useState(otherUser.nickname ?? '');

  const [randomSeed, setRandomSeed] = useState(() => new Date().getDate());
  const featuredWord = useMemo(() => {
    if (words.length === 0) return null;
    return words[randomSeed % words.length];
  }, [words, randomSeed]);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddPostIt(noteText, noteColor);
    setNoteText('');
    setNoteSheetOpen(false);
  };

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMood(activeUserId, moodEmojiDraft, moodTextDraft.trim() || 'Por aquí');
    setMoodSheetOpen(false);
  };

  return (
    <div className="flex flex-1 flex-col justify-between">
      {/* Indicador minimalista de progreso tipo Story / Walkthrough */}
      <div className="mb-6 space-y-2">
        <div className="grid grid-cols-4 gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStep(s.id);
                if (s.id !== 0) setEditStickers(false);
              }}
              className="group py-1 text-left"
              aria-label={`Paso ${s.id + 1}: ${s.label}`}
            >
              <div
                className="h-1 w-full rounded-full transition-all duration-300"
                style={{
                  backgroundColor:
                    s.id <= step
                      ? 'var(--accent)'
                      : 'color-mix(in srgb, var(--text-muted) 22%, transparent)',
                  opacity: s.id === step ? 1 : s.id < step ? 0.55 : 0.4,
                }}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] opacity-55">
          <span>
            0{step + 1} · {STEPS[step].label}
          </span>
          <span>
            {step + 1} / {STEPS.length}
          </span>
        </div>
      </div>

      {/* PANTALLA 1: PORTADA VIVA DIRECTO SOBRE EL PAPEL */}
      {step === 0 && (
        <div
          key="step-0"
          className="animate-page-enter relative flex flex-1 flex-col justify-between py-4"
        >
          <div className="relative z-10 flex flex-1 flex-col justify-center space-y-8">
            <div className="space-y-3">
              {theme.characterTheme && (
                <div className="inline-flex items-center gap-2 rounded-full subtle-surface py-1 pr-3 pl-1">
                  {theme.characterTheme.imageUrl ? (
                    <img
                      src={theme.characterTheme.imageUrl}
                      alt={theme.characterTheme.name}
                      className="h-6 w-6 rounded-full bg-white/80 object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-xs">
                      {theme.characterTheme.badgeEmoji || '✨'}
                    </span>
                  )}
                  <span className="text-[11px] font-semibold opacity-80">
                    Tema: {theme.characterTheme.name}
                  </span>
                </div>
              )}
              <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-50">
                {words.length} {words.length === 1 ? 'palabra compartida' : 'palabras compartidas'}
              </p>
              <h1 className="font-heading text-5xl font-bold tracking-tight leading-[1.05] sm:text-6xl">
                {theme.notebookTitle}
              </h1>
              <p className="max-w-md text-base leading-relaxed opacity-75">
                {theme.notebookSubtitle}
              </p>
            </div>

            {/* Firmas de mood directamente sobre el papel (sin cajas) */}
            <div className="space-y-3 border-t ink-divider pt-5">
              {(['user_a', 'user_b'] as UserId[]).map((uid) => {
                const u = users[uid];
                const isMe = uid === activeUserId;
                return (
                  <button
                    key={uid}
                    type="button"
                    onClick={() => {
                      if (isMe) {
                        setMoodEmojiDraft(u.moodEmoji);
                        setMoodTextDraft(u.moodText);
                        setMoodSheetOpen(true);
                      } else {
                        setNicknameDraft(u.nickname ?? '');
                        setNicknameSheetOpen(true);
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 py-1 text-left transition hover:opacity-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar user={u} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold">{u.name}</span>
                          {u.nickname && (
                            <span className="text-[11px] italic opacity-55">“{u.nickname}”</span>
                          )}
                        </div>
                        <p className="truncate text-xs opacity-70">
                          {u.moodEmoji} {u.moodText}
                        </p>
                        {u.bio && <p className="truncate text-[11px] opacity-55">{u.bio}</p>}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold underline underline-offset-4 opacity-60">
                      {isMe ? 'Tu estado' : u.nickname ? 'Apodo' : '+ Apodo'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Acciones discretas de portada: decorar con stickers + compartir link */}
            <div className="relative z-30 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditStickers((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition active:scale-95 ${
                  editStickers ? 'accent-btn shadow-sm' : 'subtle-surface'
                }`}
              >
                <Sticker className="h-4 w-4" />
                {editStickers ? 'Ocultar stickers' : 'Pegar sticker'}
              </button>

              {corkboardStickers.length > 0 && (
                <button
                  type="button"
                  onClick={() => corkboardStickers.forEach((s) => onRemoveSticker(s.id))}
                  className="subtle-surface inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-rose-600 transition active:scale-95"
                  title="Quitar todos los stickers de la portada"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Limpiar ({corkboardStickers.length})
                </button>
              )}

              {spaceId && (
                <button
                  type="button"
                  onClick={() => {
                    const url = buildInviteUrl(spaceId);
                    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                      void navigator.share({
                        title: theme.notebookTitle,
                        text: `¡Únete a nuestro diccionario compartido “${theme.notebookTitle}”!`,
                        url,
                      });
                    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      void navigator.clipboard.writeText(url);
                      setCopiedInvite(true);
                      window.setTimeout(() => setCopiedInvite(false), 2000);
                    }
                  }}
                  className="subtle-surface inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition active:scale-95"
                >
                  {copiedInvite ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Share2 className="h-4 w-4" />
                  )}
                  {copiedInvite ? 'Link copiado' : 'Invitar'}
                </button>
              )}
            </div>

            {editStickers && (
              <div className="glass-dock animate-sheet-up relative z-30 rounded-2xl p-3">
                <p className="mb-2 text-[11px] opacity-70">
                  Toca para pegar en cualquier parte · arrastra o toca un sticker para rotarlo
                </p>
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                  {stickerLibrary.map((stk) => (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => onPlaceSticker(stk.id)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/75 text-2xl transition active:scale-90"
                    >
                      {stk.kind === 'emoji' ? (
                        stk.content
                      ) : (
                        <img
                          src={stk.content}
                          alt={stk.label}
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <StickerLayer
            stickers={corkboardStickers}
            library={stickerLibrary}
            editable={editStickers}
            onUpdate={onUpdateSticker}
            onRemove={onRemoveSticker}
          />
        </div>
      )}

      {/* PANTALLA 2: RECUERDO DEL DÍA (HOJA EDITORIAL SIN CAJAS) */}
      {step === 1 && (
        <div
          key="step-1"
          className="animate-page-enter flex flex-1 flex-col justify-center py-4 space-y-6"
        >
          {featuredWord ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] opacity-55">
                  Palabra rescatada
                </span>
                <button
                  type="button"
                  onClick={() => setRandomSeed((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold opacity-70 hover:bg-black/5 hover:opacity-100"
                >
                  <Dice5 className="h-4 w-4" />
                  Otra
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-xs italic opacity-60">
                    {featuredWord.partOfSpeech}
                    {featuredWord.phonetic ? ` · ${featuredWord.phonetic}` : ''}
                  </span>
                  <h2 className="font-heading mt-1 text-4xl font-bold leading-tight sm:text-5xl">
                    {featuredWord.term}
                  </h2>
                </div>

                <p className="text-lg leading-relaxed opacity-90 sm:text-xl">
                  {featuredWord.definition}
                </p>

                {featuredWord.example && (
                  <p className="border-l-2 pl-4 text-sm italic leading-relaxed opacity-70" style={{ borderColor: 'var(--accent)' }}>
                    {featuredWord.example}
                  </p>
                )}

                {featuredWord.origin && (
                  <p className="text-xs leading-relaxed opacity-60">
                    <strong>Origen:</strong> {featuredWord.origin}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t ink-divider pt-4">
                <span className="text-xs opacity-65">
                  Escrita por {users[featuredWord.authorId].avatar}{' '}
                  <strong>{users[featuredWord.authorId].name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenWord(featuredWord.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
                  style={{ color: 'var(--accent)' }}
                >
                  Abrir ficha
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <h2 className="font-heading text-3xl font-bold">Tu libro está en blanco</h2>
              <p className="text-sm opacity-70">Agreguen su primera palabra compartida para empezar.</p>
              <button
                type="button"
                onClick={onQuickAddWord}
                className="accent-btn rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Crear primera palabra
              </button>
            </div>
          )}
        </div>
      )}

      {/* PANTALLA 3: NOTAS Y RETO DIRECTO SOBRE EL PAPEL */}
      {step === 2 && (
        <div
          key="step-2"
          className="animate-page-enter flex flex-1 flex-col justify-between py-2 space-y-6"
        >
          {/* Reto semanal integrado arriba sin caja */}
          <div className="space-y-2 border-b ink-divider pb-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-55">
                Reto de la semana
              </span>
              <button
                type="button"
                onClick={onNextPrompt}
                className="inline-flex items-center gap-1 text-xs font-medium opacity-60 hover:opacity-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Cambiar
              </button>
            </div>
            <p className="font-heading text-xl font-semibold leading-snug sm:text-2xl">
              “{WEEKLY_PROMPTS[weeklyPromptIndex % WEEKLY_PROMPTS.length]}”
            </p>
            <button
              type="button"
              onClick={onQuickAddWord}
              className="text-xs font-bold underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              Responder con una palabra →
            </button>
          </div>

          {/* Post-its pegados directo sobre el papel */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold">Notas pegadas</h2>
              <button
                type="button"
                onClick={() => setNoteSheetOpen(true)}
                className="accent-btn inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Dejar nota
              </button>
            </div>

            {postIts.length === 0 ? (
              <p className="py-8 text-center text-sm opacity-60">
                No hay notas pegadas todavía. Deja un recado para la próxima vez que entre la otra persona.
              </p>
            ) : (
              <div className="grid gap-3.5 sm:grid-cols-2">
                {postIts.map((note) => {
                  const author = users[note.authorId];
                  return (
                    <div
                      key={note.id}
                      style={{ transform: `rotate(${note.rotation * 0.65}deg)` }}
                      className={`rounded-2xl border p-4 shadow-sm transition hover:rotate-0 ${POSTIT_STYLES[note.color]}`}
                    >
                      <p className="text-sm font-medium leading-relaxed">{note.text}</p>
                      <div className="mt-3 flex items-center justify-between text-[11px] opacity-70">
                        <span>
                          {author.avatar} {author.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeletePostIt(note.id)}
                          className="rounded-lg p-1 hover:bg-black/10"
                          aria-label="Eliminar nota"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PANTALLA 4: PIZARRA A PANTALLA COMPLETA (2400×2400 CON BARRA LATERAL) */}
      {step === 3 && (
        <DoodlePad
          initialDataUrl={doodleDataUrl}
          onSave={onSaveDoodle}
          onBack={() => setStep(2)}
        />
      )}

      {/* Pie de navegación del Walkthrough (oculto en pizarra full-screen para no estorbar) */}
      {step < 3 && (
        <div className="mt-8 mb-6 flex items-center justify-between border-t ink-divider pt-4">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold opacity-75 transition hover:opacity-100 disabled:invisible"
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </button>

          <button
            type="button"
            onClick={() => {
              setEditStickers(false);
              setStep((s) => s + 1);
            }}
            className="accent-btn inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-semibold shadow-sm"
          >
            Siguiente: {STEPS[step + 1].label}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Bottom sheet: editar mood */}
      {moodSheetOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setMoodSheetOpen(false)}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveMood}
              className="card-surface animate-sheet-up max-h-[88dvh] w-full max-w-md space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5"
            >
            <div className="mx-auto h-1 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">Tu mood hoy, {activeUser.name}</h3>
              <button
                type="button"
                onClick={() => setMoodSheetOpen(false)}
                className="rounded-full p-1.5 hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setMoodEmojiDraft(em)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl transition ${
                    moodEmojiDraft === em
                      ? 'accent-soft-badge ring-2 ring-amber-500'
                      : 'subtle-surface hover:scale-105'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={moodTextDraft}
              onChange={(e) => setMoodTextDraft(e.target.value)}
              placeholder="¿En qué mood andas?"
              className="w-full rounded-xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm outline-none"
            />
            <button type="submit" className="accent-btn w-full rounded-full py-2.5 text-sm font-semibold">
              Guardar mood
            </button>
          </form>
        </div>,
        document.body
      )}

      {/* Bottom sheet: poner apodo a la otra persona (único campo editable de ella) */}
      {nicknameSheetOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setNicknameSheetOpen(false)}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateNickname(otherUserId, nicknameDraft.trim() || undefined);
                setNicknameSheetOpen(false);
              }}
              className="card-surface animate-sheet-up max-h-[88dvh] w-full max-w-md space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5"
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-black/15 sm:hidden" />
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-bold">
                  Apodo para {otherUser.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setNicknameSheetOpen(false)}
                  className="rounded-full p-1.5 hover:bg-black/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs opacity-65">
                Su foto, nombre principal y estado solo los edita {otherUser.name}. Aquí puedes ponerle un apodo dentro del cuaderno.
              </p>
              <input
                type="text"
                value={nicknameDraft}
                onChange={(e) => setNicknameDraft(e.target.value)}
                placeholder={`Ej. Apodo para ${otherUser.name}`}
                className="w-full rounded-xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm outline-none"
                autoFocus
              />
              <button type="submit" className="accent-btn w-full rounded-full py-2.5 text-sm font-semibold">
                Guardar apodo
              </button>
            </form>
          </div>,
          document.body
        )}

      {/* Bottom sheet: nueva nota post-it */}
      {noteSheetOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setNoteSheetOpen(false)}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmitNote}
              className="card-surface animate-sheet-up max-h-[88dvh] w-full max-w-md space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5"
            >
            <div className="mx-auto h-1 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold">Nueva nota rápida</h3>
              <button
                type="button"
                onClick={() => setNoteSheetOpen(false)}
                className="rounded-full p-1.5 hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={`Escribe algo para que lo vea ${
                users[activeUserId === 'user_a' ? 'user_b' : 'user_a'].name
              }...`}
              className="w-full resize-none rounded-2xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm outline-none"
              autoFocus
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {(['yellow', 'pink', 'mint', 'sky', 'lavender'] as PostItColor[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNoteColor(c)}
                    className={`h-7 w-7 rounded-full border-2 ${POSTIT_STYLES[c]} ${
                      noteColor === c ? 'scale-110 ring-2 ring-amber-500' : ''
                    }`}
                  />
                ))}
              </div>
              <button type="submit" className="accent-btn rounded-full px-5 py-2 text-xs font-semibold">
                Pegar
              </button>
            </div>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
};
