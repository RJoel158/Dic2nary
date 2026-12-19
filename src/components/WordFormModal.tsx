import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ImagePlus, Mic, SlidersHorizontal, X } from 'lucide-react';
import { useSwipeToDismiss } from '../hooks/useSwipeToDismiss';
import { hapticSuccess } from '../lib/haptics';
import { uploadMediaFile } from '../lib/supabase';
import type { PartOfSpeech, WordEntry } from '../types';
import { VoiceRecorder } from './VoiceRecorder';

interface WordFormModalProps {
  open: boolean;
  initialWord?: WordEntry | null;
  onClose: () => void;
  onSubmit: (data: {
    term: string;
    phonetic?: string;
    partOfSpeech: PartOfSpeech;
    definition: string;
    example?: string;
    origin?: string;
    imageUrl?: string;
    voiceNoteUrl?: string;
    tags: string[];
  }) => void;
}

const PARTS_OF_SPEECH: PartOfSpeech[] = [
  'chiste interno',
  'frase',
  'sustantivo',
  'apodo',
  'verbo',
  'adjetivo',
];

export const WordFormModal: React.FC<WordFormModalProps> = ({
  open,
  initialWord,
  onClose,
  onSubmit,
}) => {
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>('chiste interno');
  const [phonetic, setPhonetic] = useState('');
  const [example, setExample] = useState('');
  const [origin, setOrigin] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [voiceNoteUrl, setVoiceNoteUrl] = useState<string | undefined>();
  const [uploadingImg, setUploadingImg] = useState(false);

  // Paneles opcionales ocultos por defecto para cero fricción
  const [showAudio, setShowAudio] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const { dragHandlers, sheetStyle } = useSwipeToDismiss(onClose);

  useEffect(() => {
    if (!open) return;
    if (initialWord) {
      setTerm(initialWord.term);
      setDefinition(initialWord.definition);
      setPartOfSpeech(initialWord.partOfSpeech);
      setPhonetic(initialWord.phonetic ?? '');
      setExample(initialWord.example ?? '');
      setOrigin(initialWord.origin ?? '');
      setTagsRaw(initialWord.tags.join(', '));
      setImageUrl(initialWord.imageUrl);
      setVoiceNoteUrl(initialWord.voiceNoteUrl);
      setShowAudio(Boolean(initialWord.voiceNoteUrl));
      setShowDetails(
        Boolean(initialWord.example || initialWord.origin || initialWord.phonetic || initialWord.tags.length)
      );
    } else {
      setTerm('');
      setDefinition('');
      setPartOfSpeech('chiste interno');
      setPhonetic('');
      setExample('');
      setOrigin('');
      setTagsRaw('');
      setImageUrl(undefined);
      setVoiceNoteUrl(undefined);
      setShowAudio(false);
      setShowDetails(false);
    }
  }, [open, initialWord]);

  if (!open || typeof document === 'undefined') return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const url = await uploadMediaFile(file, 'words', ext);
      setImageUrl(url);
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const resetForm = () => {
    setTerm('');
    setDefinition('');
    setPartOfSpeech('chiste interno');
    setPhonetic('');
    setExample('');
    setOrigin('');
    setTagsRaw('');
    setImageUrl(undefined);
    setVoiceNoteUrl(undefined);
    setShowAudio(false);
    setShowDetails(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!term.trim() || !definition.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    onSubmit({
      term,
      phonetic,
      partOfSpeech,
      definition,
      example,
      origin,
      imageUrl,
      voiceNoteUrl,
      tags,
    });

    hapticSuccess();
    resetForm();
    onClose();
  };

  const extrasCount =
    (example.trim() ? 1 : 0) +
    (origin.trim() ? 1 : 0) +
    (phonetic.trim() ? 1 : 0) +
    (tagsRaw.trim() ? 1 : 0) +
    (partOfSpeech !== 'chiste interno' ? 1 : 0);

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={sheetStyle}
        className="card-surface animate-sheet-up max-h-[88dvh] w-full max-w-md overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div {...dragHandlers} className="cursor-grab pb-1 active:cursor-grabbing">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-current opacity-20 sm:hidden" />

          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.14em] opacity-55">
              {initialWord ? 'Editar palabra' : 'Nueva palabra'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 opacity-65 hover:bg-black/10 hover:opacity-100"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Solo 2 campos principales, estilo libreta rápida */}
          <input
            type="text"
            required
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Palabra o frase..."
            className="font-heading w-full border-b ink-divider bg-transparent pb-2.5 text-2xl font-bold outline-none placeholder:opacity-40 focus:border-amber-600"
            autoFocus
          />

          <textarea
            required
            rows={3}
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            placeholder="¿Qué significa entre ustedes?"
            className="w-full resize-none bg-transparent py-1 text-sm leading-relaxed outline-none placeholder:opacity-45"
          />

          {/* Previsualización compacta si se adjuntó foto */}
          {imageUrl && (
            <div className="relative inline-block">
              <img
                src={imageUrl}
                alt="Vista previa"
                className="h-24 w-24 rounded-2xl border border-black/10 object-cover shadow-xs"
              />
              <button
                type="button"
                onClick={() => setImageUrl(undefined)}
                className="absolute -top-2 -right-2 rounded-full bg-neutral-900 p-1 text-white shadow"
                aria-label="Quitar foto"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Grabador de audio solo si el usuario toca "Audio" */}
          {showAudio && (
            <div className="animate-sheet-up">
              <VoiceRecorder value={voiceNoteUrl} onChange={setVoiceNoteUrl} />
            </div>
          )}

          {/* Detalles opcionales solo si el usuario toca "Detalles" */}
          {showDetails && (
            <div className="subtle-surface animate-sheet-up space-y-2.5 rounded-2xl p-3.5">
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                {PARTS_OF_SPEECH.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPartOfSpeech(p)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      partOfSpeech === p ? 'accent-btn' : 'card-surface opacity-75'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={example}
                onChange={(e) => setExample(e.target.value)}
                placeholder="Ejemplo en una frase..."
                className="card-surface w-full rounded-xl px-3 py-2 text-xs outline-none"
              />
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="¿Cómo nació esta palabra?"
                className="card-surface w-full rounded-xl px-3 py-2 text-xs outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={phonetic}
                  onChange={(e) => setPhonetic(e.target.value)}
                  placeholder="/pronunciación/"
                  className="card-surface w-full rounded-xl px-3 py-2 text-xs outline-none"
                />
                <input
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="tags: noche, meme"
                  className="card-surface w-full rounded-xl px-3 py-2 text-xs outline-none"
                />
              </div>
            </div>
          )}

          {/* Barra inferior compacta: adjuntos opcionales + botón Guardar */}
          <div className="flex items-center justify-between gap-2 border-t border-black/10 pt-3">
            <div className="flex items-center gap-1.5">
              <label
                className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition active:scale-95 ${
                  imageUrl ? 'accent-soft-badge' : 'subtle-surface opacity-80 hover:opacity-100'
                }`}
                title="Adjuntar foto o meme"
              >
                <ImagePlus className="h-4 w-4" />
                <span className="hidden xs:inline">{uploadingImg ? '...' : 'Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImageUpload(e)}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowAudio((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition active:scale-95 ${
                  showAudio || voiceNoteUrl
                    ? 'accent-soft-badge'
                    : 'subtle-surface opacity-80 hover:opacity-100'
                }`}
                title="Grabar nota de voz"
              >
                <Mic className="h-4 w-4" />
                <span className="hidden xs:inline">Audio</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition active:scale-95 ${
                  showDetails || extrasCount > 0
                    ? 'accent-soft-badge'
                    : 'subtle-surface opacity-80 hover:opacity-100'
                }`}
                title="Más detalles opcionales"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{extrasCount > 0 ? `Más (${extrasCount})` : 'Más'}</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={!term.trim() || !definition.trim()}
              className="accent-btn h-10 rounded-full px-5 text-xs font-semibold shadow-sm disabled:opacity-40"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
