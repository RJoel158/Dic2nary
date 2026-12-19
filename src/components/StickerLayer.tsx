import React, { useRef, useState } from 'react';
import { RotateCcw, RotateCw, Trash2, Volume2, ZoomIn, ZoomOut } from 'lucide-react';
import type { PlacedSticker, StickerAsset } from '../types';

interface StickerLayerProps {
  stickers: PlacedSticker[];
  library: StickerAsset[];
  editable?: boolean;
  onUpdate: (id: string, patch: Partial<PlacedSticker>) => void;
  onRemove: (id: string) => void;
}

export const StickerLayer: React.FC<StickerLayerProps> = ({
  stickers,
  library,
  onUpdate,
  onRemove,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const draggingRef = useRef<{
    id: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  } | null>(null);

  const assetMap = new Map(library.map((a) => [a.id, a]));

  const playStickerAudio = (stickerId: string, audioUrl: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    setPlayingId(stickerId);
    audio.onended = () => setPlayingId((prev) => (prev === stickerId ? null : prev));
    audio.onerror = () => setPlayingId((prev) => (prev === stickerId ? null : prev));
    void audio.play().catch(() => setPlayingId(null));
  };

  const handlePointerDown = (e: React.PointerEvent, sticker: PlacedSticker) => {
    e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const currentX = (sticker.x / 100) * rect.width;
    const currentY = (sticker.y / 100) * rect.height;

    draggingRef.current = {
      id: sticker.id,
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left - currentX,
      offsetY: e.clientY - rect.top - currentY,
      moved: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(sticker.id);
    onUpdate(sticker.id, { zIndex: Date.now() % 10000 });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    const container = containerRef.current;
    if (!drag || !container || drag.pointerId !== e.pointerId) return;

    drag.moved = true;
    const rect = container.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left - drag.offsetX) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top - drag.offsetY) / rect.height) * 100;

    const x = Math.max(4, Math.min(96, Number(rawX.toFixed(1))));
    const y = Math.max(4, Math.min(96, Number(rawY.toFixed(1))));
    onUpdate(drag.id, { x, y });
  };

  const handlePointerUp = (e: React.PointerEvent, sticker: PlacedSticker, asset: StickerAsset) => {
    const drag = draggingRef.current;
    if (drag?.pointerId === e.pointerId) {
      if (!drag.moved && asset.audioUrl) {
        playStickerAudio(sticker.id, asset.audioUrl);
      }
      draggingRef.current = null;
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={() => setSelectedId(null)}
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      {stickers.map((sticker) => {
        const asset = assetMap.get(sticker.assetId);
        if (!asset) return null;
        const isSelected = selectedId === sticker.id;
        const hasAudio = Boolean(asset.audioUrl);
        const isPlaying = playingId === sticker.id;

        return (
          <div
            key={sticker.id}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              zIndex: 25 + (sticker.zIndex % 30),
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg) scale(${
                isPlaying ? sticker.scale * 1.14 : sticker.scale
              })`,
            }}
            onPointerDown={(e) => handlePointerDown(e, sticker)}
            onPointerMove={handlePointerMove}
            onPointerUp={(e) => handlePointerUp(e, sticker, asset)}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId((cur) => (cur === sticker.id ? null : sticker.id));
            }}
            className={`sticker-cutout pointer-events-auto absolute cursor-grab transition-transform duration-150 active:cursor-grabbing ${
              isSelected ? 'ring-2 ring-amber-500/70 ring-offset-2 rounded-xl' : ''
            }`}
            title={
              hasAudio
                ? `${asset.label} · arrastra para mover o toca para escuchar`
                : `${asset.label} · arrastra para mover o toca para editar`
            }
          >
            {asset.kind === 'emoji' ? (
              <span
                className={`block text-4xl leading-none select-none ${
                  isPlaying ? 'animate-bounce' : ''
                }`}
              >
                {asset.content}
              </span>
            ) : (
              <img
                src={asset.content}
                alt={asset.label}
                draggable={false}
                className={`sticker-image-cutout h-16 w-16 object-contain select-none ${
                  isPlaying ? 'animate-bounce' : ''
                }`}
              />
            )}

            {hasAudio && !isSelected && (
              <span
                className={`accent-btn absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full shadow ${
                  isPlaying ? 'animate-ping' : ''
                }`}
              >
                <Volume2 className="h-3 w-3" />
              </span>
            )}

            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                style={{
                  transform: `rotate(${-sticker.rotation}deg) scale(${1 / sticker.scale})`,
                }}
                className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-neutral-900/92 px-2 py-1 text-white shadow-lg"
              >
                {hasAudio && asset.audioUrl && (
                  <button
                    type="button"
                    onClick={() => playStickerAudio(sticker.id, asset.audioUrl!)}
                    className="p-1 text-emerald-300 hover:text-emerald-200"
                    title="Escuchar audio"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onUpdate(sticker.id, { rotation: sticker.rotation - 15 })}
                  className="p-1 hover:text-amber-300"
                  title="Rotar izquierda"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate(sticker.id, { rotation: sticker.rotation + 15 })}
                  className="p-1 hover:text-amber-300"
                  title="Rotar derecha"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, {
                      scale: Math.max(0.55, Number((sticker.scale - 0.15).toFixed(2))),
                    })
                  }
                  className="p-1 hover:text-amber-300"
                  title="Reducir"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(sticker.id, {
                      scale: Math.min(2.2, Number((sticker.scale + 0.15).toFixed(2))),
                    })
                  }
                  className="p-1 hover:text-amber-300"
                  title="Agrandar"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemove(sticker.id);
                    setSelectedId(null);
                  }}
                  className="p-1 text-rose-400 hover:text-rose-300"
                  title="Quitar sticker"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
