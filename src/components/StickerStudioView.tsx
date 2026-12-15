import React, { useState } from 'react';
import { ImagePlus, Plus, Sparkles, X } from 'lucide-react';
import { uploadMediaFile } from '../lib/supabase';
import type { StickerAsset } from '../types';

interface StickerStudioViewProps {
  library: StickerAsset[];
  onCreateSticker: (label: string, content: string, kind: 'image' | 'emoji') => void;
  onPlaceOnCorkboard: (assetId: string) => void;
}

export const StickerStudioView: React.FC<StickerStudioViewProps> = ({
  library,
  onCreateSticker,
  onPlaceOnCorkboard,
}) => {
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [creatorTab, setCreatorTab] = useState<'photo' | 'emoji'>('photo');
  const [label, setLabel] = useState('');
  const [emojiInput, setEmojiInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [placedToast, setPlacedToast] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const url = await uploadMediaFile(file, 'stickers', ext);
      onCreateSticker(label.trim() || file.name.replace(/\.[^.]+$/, ''), url, 'image');
      setLabel('');
      setCreatorOpen(false);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddEmoji = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emojiInput.trim()) return;
    onCreateSticker(label.trim() || 'Sticker', emojiInput.trim(), 'emoji');
    setLabel('');
    setEmojiInput('');
    setCreatorOpen(false);
  };

  const handleQuickPlace = (stk: StickerAsset) => {
    onPlaceOnCorkboard(stk.id);
    setPlacedToast(`“${stk.label}” pegado en la portada ✨`);
    window.setTimeout(() => setPlacedToast(null), 2200);
  };

  return (
    <div className="animate-page-enter space-y-6">
      <div className="flex items-end justify-between gap-3 border-b ink-divider pb-5">
        <div>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Stickers</h1>
          <p className="mt-1 text-xs opacity-65">
            Toca uno para pegarlo en tu portada · {library.length} en la colección
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreatorOpen(true)}
          className="accent-btn inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Crear
        </button>
      </div>

      {placedToast && (
        <div className="accent-soft-badge animate-sheet-up rounded-full px-4 py-2 text-center text-xs font-semibold">
          {placedToast}
        </div>
      )}

      {/* Plancha de stickers directo sobre el papel (sin contenedor web) */}
      <div className="grid grid-cols-3 gap-5 pt-2 sm:grid-cols-4 md:grid-cols-5">
        {library.map((stk) => (
          <button
            key={stk.id}
            type="button"
            onClick={() => handleQuickPlace(stk)}
            className="group flex flex-col items-center gap-1.5 py-2 text-center transition active:scale-90"
          >
            <div className="sticker-cutout flex h-16 w-16 items-center justify-center transition group-hover:scale-110">
              {stk.kind === 'emoji' ? (
                <span className="text-5xl leading-none">{stk.content}</span>
              ) : (
                <img
                  src={stk.content}
                  alt={stk.label}
                  className="sticker-image-cutout h-14 w-14 object-cover"
                />
              )}
            </div>
            <span className="line-clamp-1 text-[11px] font-medium opacity-65">{stk.label}</span>
          </button>
        ))}
      </div>

      {/* Bottom sheet para crear sticker nuevo */}
      {creatorOpen && (
        <div
          onClick={() => setCreatorOpen(false)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-surface animate-sheet-up w-full max-w-md space-y-4 rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5"
          >
            <div className="mx-auto h-1 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold">Nuevo sticker</h2>
              <button
                type="button"
                onClick={() => setCreatorOpen(false)}
                className="rounded-full p-1.5 hover:bg-black/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="subtle-surface grid grid-cols-2 rounded-full p-1">
              <button
                type="button"
                onClick={() => setCreatorTab('photo')}
                className={`rounded-full py-1.5 text-xs font-semibold transition ${
                  creatorTab === 'photo' ? 'accent-btn' : 'opacity-70'
                }`}
              >
                Foto / meme
              </button>
              <button
                type="button"
                onClick={() => setCreatorTab('emoji')}
                className={`rounded-full py-1.5 text-xs font-semibold transition ${
                  creatorTab === 'emoji' ? 'accent-btn' : 'opacity-70'
                }`}
              >
                Emoji
              </button>
            </div>

            {creatorTab === 'photo' ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Nombre (opcional)"
                  className="w-full rounded-xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm outline-none"
                />
                <label className="accent-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold">
                  <ImagePlus className="h-4 w-4" />
                  {uploading ? 'Creando sticker...' : 'Elegir imagen'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <form onSubmit={handleAddEmoji} className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={emojiInput}
                    onChange={(e) => setEmojiInput(e.target.value)}
                    placeholder="🦄"
                    maxLength={4}
                    className="w-20 rounded-xl border border-black/15 bg-transparent py-2 text-center text-2xl outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Nombre"
                    className="flex-1 rounded-xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold"
                >
                  <Sparkles className="h-4 w-4" />
                  Guardar sticker
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
