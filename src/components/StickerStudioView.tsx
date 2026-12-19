import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Plus, Search, Sparkles, Volume2, X } from 'lucide-react';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';
import { hapticLight, hapticSuccess } from '../lib/haptics';
import {
  isGiphyConfigured,
  searchGiphyStickers,
  type GiphyStickerResult,
} from '../lib/giphy';
import { uploadMediaFile } from '../lib/supabase';
import type { StickerAsset } from '../types';
import { VoiceRecorder } from './VoiceRecorder';

interface StickerStudioViewProps {
  library: StickerAsset[];
  onCreateSticker: (
    label: string,
    content: string,
    kind: 'image' | 'emoji',
    audioUrl?: string
  ) => void;
  onPlaceOnCorkboard: (assetId: string) => void;
}

const GIF_CHIPS = ['snoopy', 'hello kitty', 'kuromi', 'cinnamoroll', 'stitch', 'totoro', 'anime'];

export const StickerStudioView: React.FC<StickerStudioViewProps> = ({
  library,
  onCreateSticker,
  onPlaceOnCorkboard,
}) => {
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [creatorTab, setCreatorTab] = useState<'gif' | 'photo' | 'emoji'>(
    isGiphyConfigured ? 'gif' : 'photo'
  );
  const [label, setLabel] = useState('');
  const [emojiInput, setEmojiInput] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>();
  const [audioUrl, setAudioUrl] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);
  const [placedToast, setPlacedToast] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Estado de búsqueda GIPHY para stickers animados
  const [gifQuery, setGifQuery] = useState('');
  const [gifLoading, setGifLoading] = useState(false);
  const [gifResults, setGifResults] = useState<GiphyStickerResult[]>([]);
  const [selectedGif, setSelectedGif] = useState<GiphyStickerResult | null>(null);

  const resetCreator = () => {
    setLabel('');
    setEmojiInput('');
    setPhotoPreview(undefined);
    setAudioUrl(undefined);
    setSelectedGif(null);
    setGifQuery('');
    setGifResults([]);
    setCreatorOpen(false);
  };

  const { dragHandlers, sheetStyle } = useSwipeToDismiss(resetCreator);

  const runGifSearch = async (term: string) => {
    if (!term.trim()) return;
    setGifLoading(true);
    try {
      const list = await searchGiphyStickers(term, 12);
      setGifResults(list);
    } finally {
      setGifLoading(false);
    }
  };

  const handleSaveGifSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGif) return;
    onCreateSticker(
      label.trim() || selectedGif.title.slice(0, 22) || 'GIF',
      selectedGif.fullUrl,
      'image',
      audioUrl
    );
    hapticSuccess();
    resetCreator();
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const url = await uploadMediaFile(file, 'stickers', ext);
      setPhotoPreview(url);
      if (!label.trim()) setLabel(file.name.replace(/\.[^.]+$/, ''));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSavePhotoSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoPreview) return;
    onCreateSticker(label.trim() || 'Sticker', photoPreview, 'image', audioUrl);
    hapticSuccess();
    resetCreator();
  };

  const handleAddEmoji = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emojiInput.trim()) return;
    onCreateSticker(label.trim() || 'Sticker', emojiInput.trim(), 'emoji', audioUrl);
    hapticSuccess();
    resetCreator();
  };

  const playPreview = (stk: StickerAsset, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!stk.audioUrl) return;
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(stk.audioUrl);
    audioRef.current = audio;
    setPlayingId(stk.id);
    audio.onended = () => setPlayingId(null);
    void audio.play().catch(() => setPlayingId(null));
  };

  const handleQuickPlace = (stk: StickerAsset) => {
    hapticLight();
    onPlaceOnCorkboard(stk.id);
    setPlacedToast(
      stk.audioUrl
        ? `“${stk.label}” con audio pegado en la portada 🔊`
        : `“${stk.label}” pegado en la portada ✨`
    );
    window.setTimeout(() => setPlacedToast(null), 2400);
  };

  return (
    <div className="animate-page-enter space-y-6">
      <div className="flex items-end justify-between gap-3 border-b ink-divider pb-5">
        <div>
          <h1 className="font-heading text-4xl font-bold tracking-tight">Stickers</h1>
          <p className="mt-1 text-xs opacity-65">
            Toca para pegar en portada · los de 🔊 suenan al tocarlos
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

      {/* Plancha de stickers directo sobre el papel */}
      <div className="grid grid-cols-3 gap-5 pt-2 sm:grid-cols-4 md:grid-cols-5">
        {library.map((stk) => {
          const isPlaying = playingId === stk.id;
          return (
            <div key={stk.id} className="relative flex flex-col items-center gap-1.5 py-2 text-center">
              <button
                type="button"
                onClick={() => handleQuickPlace(stk)}
                className="group flex flex-col items-center gap-1.5 transition active:scale-90"
              >
                <div
                  className={`sticker-cutout relative flex h-16 w-16 items-center justify-center transition group-hover:scale-110 ${
                    isPlaying ? 'animate-bounce' : ''
                  }`}
                >
                  {stk.kind === 'emoji' ? (
                    <span className="text-5xl leading-none">{stk.content}</span>
                  ) : (
                    <img
                      src={stk.content}
                      alt={stk.label}
                      className="sticker-image-cutout h-14 w-14 object-contain"
                    />
                  )}
                </div>
                <span className="line-clamp-1 text-[11px] font-medium opacity-65">{stk.label}</span>
              </button>

              {stk.audioUrl && (
                <button
                  type="button"
                  onClick={(e) => playPreview(stk, e)}
                  className="accent-btn absolute top-1 right-2 flex h-6 w-6 items-center justify-center rounded-full shadow"
                  title="Escuchar sonido del sticker"
                >
                  <Volume2 className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom sheet para crear sticker nuevo (GIF animado, Foto o Emoji + audio opcional) */}
      {creatorOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={resetCreator}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={sheetStyle}
              className="card-surface animate-sheet-up flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:pb-5"
            >
              <div {...dragHandlers} className="shrink-0 cursor-grab active:cursor-grabbing">
                <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-current opacity-20 sm:hidden" />
                <div className="mb-3.5 flex items-center justify-between">
                  <h2 className="font-heading text-xl font-bold">Nuevo sticker</h2>
                  <button
                    type="button"
                    onClick={resetCreator}
                    className="rounded-full p-1.5 hover:bg-black/10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="subtle-surface mb-4 grid shrink-0 grid-cols-3 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setCreatorTab('gif')}
                  className={`rounded-full py-1.5 text-xs font-semibold transition ${
                    creatorTab === 'gif' ? 'accent-btn' : 'opacity-70'
                  }`}
                >
                  ✨ GIF
                </button>
                <button
                  type="button"
                  onClick={() => setCreatorTab('photo')}
                  className={`rounded-full py-1.5 text-xs font-semibold transition ${
                    creatorTab === 'photo' ? 'accent-btn' : 'opacity-70'
                  }`}
                >
                  Foto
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

              <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-0.5">

            {/* TAB GIF ANIMADO TRANSPARENTE (GIPHY STICKERS) */}
            {creatorTab === 'gif' && (
              <form onSubmit={handleSaveGifSticker} className="space-y-3.5">
                {!isGiphyConfigured ? (
                  <p className="subtle-surface rounded-2xl p-3 text-xs opacity-75">
                    Configura <code>VITE_GIPHY_API_KEY</code> para buscar stickers GIF animados.
                  </p>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <div className="subtle-surface relative flex-1 rounded-full">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 opacity-45" />
                        <input
                          type="text"
                          value={gifQuery}
                          onChange={(e) => setGifQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void runGifSearch(gifQuery);
                            }
                          }}
                          placeholder="Snoopy, Kuromi, Hello Kitty, anime..."
                          className="h-10 w-full rounded-full bg-transparent pr-3 pl-9 text-xs outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={gifLoading || !gifQuery.trim()}
                        onClick={() => void runGifSearch(gifQuery)}
                        className="accent-btn h-10 rounded-full px-4 text-xs font-semibold disabled:opacity-45"
                      >
                        {gifLoading ? '...' : 'Buscar'}
                      </button>
                    </div>

                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                      {GIF_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            setGifQuery(chip);
                            void runGifSearch(chip);
                          }}
                          className="subtle-surface shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold capitalize opacity-80 hover:opacity-100"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {gifResults.length > 0 && (
                      <div className="grid max-h-48 grid-cols-4 gap-2 overflow-y-auto pr-0.5">
                        {gifResults.map((item) => {
                          const active = selectedGif?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSelectedGif(item);
                                if (!label.trim()) setLabel(item.title.slice(0, 20));
                              }}
                              className={`subtle-surface flex h-16 items-center justify-center rounded-2xl p-1.5 transition active:scale-95 ${
                                active ? 'ring-2 ring-amber-500' : ''
                              }`}
                            >
                              <img
                                src={item.previewUrl}
                                alt={item.title}
                                className="h-13 w-13 object-contain"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {selectedGif && (
                      <div className="space-y-3 border-t ink-divider pt-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={selectedGif.previewUrl}
                            alt={selectedGif.title}
                            className="h-14 w-14 shrink-0 object-contain"
                          />
                          <input
                            type="text"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            placeholder="Nombre del sticker"
                            className="flex-1 rounded-xl border ink-border bg-transparent px-3 py-2 text-xs outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold opacity-65">
                            Audio del sticker (opcional)
                          </span>
                          <VoiceRecorder value={audioUrl} onChange={setAudioUrl} />
                        </div>

                        <button
                          type="submit"
                          className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold"
                        >
                          <Sparkles className="h-4 w-4" />
                          Guardar GIF en nuestra colección
                        </button>
                      </div>
                    )}
                  </>
                )}
              </form>
            )}

            {/* TAB FOTO */}
            {creatorTab === 'photo' && (
              <form onSubmit={handleSavePhotoSticker} className="space-y-3.5">
                <div className="flex items-center gap-3">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Sticker"
                      className="sticker-image-cutout h-16 w-16 shrink-0 object-contain"
                    />
                  ) : null}
                  <label className="subtle-surface inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold">
                    <ImagePlus className="h-4 w-4" />
                    {uploading ? 'Subiendo...' : photoPreview ? 'Cambiar foto' : 'Elegir imagen'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePhotoUpload(e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Nombre del sticker"
                  className="w-full rounded-xl border ink-border bg-transparent px-3.5 py-2.5 text-sm outline-none"
                />

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold opacity-65">
                    Audio del sticker (opcional, suena al tocarlo)
                  </span>
                  <VoiceRecorder value={audioUrl} onChange={setAudioUrl} />
                </div>

                <button
                  type="submit"
                  disabled={!photoPreview || uploading}
                  className="accent-btn inline-flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" />
                  Guardar sticker
                </button>
              </form>
            )}

            {/* TAB EMOJI */}
            {creatorTab === 'emoji' && (
              <form onSubmit={handleAddEmoji} className="space-y-3.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={emojiInput}
                    onChange={(e) => setEmojiInput(e.target.value)}
                    placeholder="🦄"
                    maxLength={4}
                    className="w-20 rounded-xl border ink-border bg-transparent py-2 text-center text-2xl outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Nombre"
                    className="flex-1 rounded-xl border ink-border bg-transparent px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold opacity-65">
                    Audio del sticker (opcional, suena al tocarlo)
                  </span>
                  <VoiceRecorder value={audioUrl} onChange={setAudioUrl} />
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
          </div>,
          document.body
        )}
    </div>
  );
};
