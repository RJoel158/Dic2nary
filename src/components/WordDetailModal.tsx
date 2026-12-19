import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Heart,
  MessageSquare,
  Pencil,
  Quote,
  Scale,
  Sticker,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';
import { hapticLight } from '../lib/haptics';
import type {
  PlacedSticker,
  StickerAsset,
  UserId,
  UserProfile,
  WordEntry,
} from '../types';
import { StickerLayer } from './StickerLayer';

interface WordDetailModalProps {
  word: WordEntry | null;
  users: Record<UserId, UserProfile>;
  activeUserId: UserId;
  stickerLibrary: StickerAsset[];
  wordStickers: PlacedSticker[];
  onClose: () => void;
  onToggleFavorite: (wordId: string) => void;
  onToggleReaction: (wordId: string, emoji: string) => void;
  onAddCounterDef: (wordId: string, text: string, example?: string) => void;
  onAddMarginNote: (wordId: string, text: string) => void;
  onEditWord: (word: WordEntry) => void;
  onDeleteWord: (wordId: string) => void;
  onPlaceSticker: (assetId: string, wordId: string) => void;
  onUpdateSticker: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemoveSticker: (id: string) => void;
}

const QUICK_REACTIONS = ['🤣', '🔥', '💖', '😭', '🤯', '🍕'];

export const WordDetailModal: React.FC<WordDetailModalProps> = ({
  word,
  users,
  activeUserId,
  stickerLibrary,
  wordStickers,
  onClose,
  onToggleFavorite,
  onToggleReaction,
  onAddCounterDef,
  onAddMarginNote,
  onEditWord,
  onDeleteWord,
  onPlaceSticker,
  onUpdateSticker,
  onRemoveSticker,
}) => {
  const [activeTab, setActiveTab] = useState<'counters' | 'notes'>('counters');
  const [counterText, setCounterText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [editStickers, setEditStickers] = useState(false);
  const { dragHandlers, sheetStyle } = useSwipeToDismiss(onClose);

  if (!word || typeof document === 'undefined') return null;

  const author = users[word.authorId];
  const activeUser = users[activeUserId];

  const handleAddCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterText.trim()) return;
    onAddCounterDef(word.id, counterText);
    setCounterText('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddMarginNote(word.id, noteText);
    setNoteText('');
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={sheetStyle}
        className="card-surface animate-sheet-up relative max-h-[90dvh] w-full max-w-xl overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div {...dragHandlers} className="cursor-grab pb-2 active:cursor-grabbing sm:hidden">
          <div className="mx-auto h-1 w-10 rounded-full bg-current opacity-20" />
        </div>

        {/* Ficha editorial con capa de stickers */}
        <div className="subtle-surface relative mb-5 overflow-hidden rounded-[22px] p-5">
          <div className="relative z-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="accent-soft-badge rounded-full px-2.5 py-0.5 text-xs font-bold">
                  {word.letter}
                </span>
                <span className="text-xs italic opacity-70">{word.partOfSpeech}</span>
                {word.phonetic && (
                  <span className="font-mono text-xs opacity-60">{word.phonetic}</span>
                )}
              </div>

              <div className="relative z-30 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditStickers((v) => !v)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                    editStickers ? 'accent-btn border-transparent' : 'ink-border hover:bg-black/5'
                  }`}
                  title="Pegar o mover stickers"
                >
                  <Sticker className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    hapticLight();
                    onEditWord(word);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/10"
                  title="Editar palabra"
                  aria-label="Editar palabra"
                >
                  <Pencil className="h-4 w-4 opacity-75" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    hapticLight();
                    onToggleFavorite(word.id);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/10"
                  title="Favorita"
                >
                  <Heart
                    className={`h-5 w-5 ${word.favorite ? 'fill-rose-500 text-rose-500' : 'opacity-60'}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/10"
                  aria-label="Cerrar"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <h2 className="font-heading mt-2 text-3xl font-bold">{word.term}</h2>
            <p className="mt-2.5 text-base leading-relaxed">{word.definition}</p>

            {word.example && (
              <p className="mt-3 flex items-start gap-2 text-sm italic opacity-75">
                <Quote className="mt-0.5 h-4 w-4 shrink-0 opacity-55" />
                <span>{word.example}</span>
              </p>
            )}

            {word.origin && (
              <p className="mt-2 text-xs opacity-65">
                <strong>Origen:</strong> {word.origin}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-65">
              <span>
                {author.avatar} <strong>{author.name}</strong> ·{' '}
                {new Date(word.createdAt).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
              {word.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {word.tags.map((t) => (
                    <span key={t} className="rounded-full bg-black/8 px-2 py-0.5">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <StickerLayer
            stickers={wordStickers}
            library={stickerLibrary}
            editable={editStickers}
            onUpdate={onUpdateSticker}
            onRemove={onRemoveSticker}
          />
        </div>

        {/* Bandeja horizontal de stickers */}
        {editStickers && (
          <div className="subtle-surface animate-sheet-up mb-5 rounded-2xl p-3">
            <p className="mb-2 text-[11px] font-medium opacity-75">
              Toca un sticker para pegarlo arriba y arrástralo:
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {stickerLibrary.map((stk) => (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => onPlaceSticker(stk.id, word.id)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white/80 text-xl"
                >
                  {stk.kind === 'emoji' ? (
                    stk.content
                  ) : (
                    <img src={stk.content} alt={stk.label} className="h-8 w-8 rounded-lg object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Media (foto / audio) */}
        {(word.imageUrl || word.voiceNoteUrl) && (
          <div className="mb-5 space-y-3">
            {word.imageUrl && (
              <img
                src={word.imageUrl}
                alt={word.term}
                className="max-h-64 w-full rounded-2xl border border-black/10 object-cover"
              />
            )}
            {word.voiceNoteUrl && (
              <div className="subtle-surface flex items-center gap-3 rounded-2xl p-3">
                <Volume2 className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
                <audio controls src={word.voiceNoteUrl} className="h-9 flex-1" />
              </div>
            )}
          </div>
        )}

        {/* Reacciones rápidas en una sola fila */}
        <div className="no-scrollbar mb-6 flex items-center gap-1.5 overflow-x-auto pb-1">
          {QUICK_REACTIONS.map((emoji) => {
            const reactedBy = word.reactions[emoji] ?? [];
            const active = reactedBy.includes(activeUserId);
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => onToggleReaction(word.id, emoji)}
                className={`inline-flex h-9 shrink-0 items-center gap-1 rounded-full border px-3 text-sm transition active:scale-90 ${
                  active
                    ? 'border-amber-500 bg-amber-500/15 font-semibold'
                    : 'border-black/12 hover:bg-black/5'
                }`}
              >
                <span>{emoji}</span>
                {reactedBy.length > 0 && <span className="text-xs">{reactedBy.length}</span>}
              </button>
            );
          })}
        </div>

        {/* Pestaña limpia: Contra-definiciones vs Notas al margen */}
        <div className="space-y-4">
          <div className="subtle-surface grid grid-cols-2 rounded-full p-1">
            <button
              type="button"
              onClick={() => setActiveTab('counters')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                activeTab === 'counters' ? 'accent-btn' : 'opacity-70'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              Aclaraciones ({word.counterDefinitions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
                activeTab === 'notes' ? 'accent-btn' : 'opacity-70'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Notas ({word.marginNotes.length})
            </button>
          </div>

          {activeTab === 'counters' ? (
            <div className="space-y-3">
              {word.counterDefinitions.map((cd) => {
                const u = users[cd.authorId];
                return (
                  <div
                    key={cd.id}
                    className="subtle-surface rounded-2xl border-l-4 p-3.5"
                    style={{ borderLeftColor: 'var(--accent)' }}
                  >
                    <p className="text-sm">{cd.text}</p>
                    <span className="mt-1.5 block text-[11px] opacity-60">
                      — {u.avatar} {u.name}
                    </span>
                  </div>
                );
              })}
              {word.counterDefinitions.length === 0 && (
                <p className="py-2 text-center text-xs opacity-60">
                  ¿Tienes tu propia versión de esta palabra? Agrégala aquí.
                </p>
              )}
              <form onSubmit={handleAddCounter} className="flex gap-2">
                <input
                  type="text"
                  value={counterText}
                  onChange={(e) => setCounterText(e.target.value)}
                  placeholder={`Tu contra-definición como ${activeUser.name}...`}
                  className="flex-1 rounded-full border ink-border bg-transparent px-4 py-2 text-xs"
                />
                <button type="submit" className="accent-btn rounded-full px-4 py-2 text-xs font-semibold">
                  Enviar
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-3">
              {word.marginNotes.map((note) => {
                const u = users[note.authorId];
                return (
                  <div key={note.id} className="flex items-start gap-2">
                    <span className="mt-0.5 text-base">{u.avatar}</span>
                    <div className="subtle-surface flex-1 rounded-2xl px-3.5 py-2 text-xs sm:text-sm">
                      <strong className="mr-1.5">{u.name}:</strong>
                      {note.text}
                    </div>
                  </div>
                );
              })}
              {word.marginNotes.length === 0 && (
                <p className="py-2 text-center text-xs opacity-60">Sin notas al margen todavía.</p>
              )}
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Escribe una nota al margen..."
                  className="flex-1 rounded-full border ink-border bg-transparent px-4 py-2 text-xs"
                />
                <button type="submit" className="accent-btn rounded-full px-4 py-2 text-xs font-semibold">
                  Enviar
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-black/10 pt-3">
          <button
            type="button"
            onClick={() => {
              onDeleteWord(word.id);
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
