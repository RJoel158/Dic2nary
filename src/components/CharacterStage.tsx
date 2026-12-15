import React, { useState } from 'react';
import type { CharacterTheme } from '../types';

interface CharacterStageProps {
  theme?: CharacterTheme;
  partnerName?: string;
}

const MASCOT_LINES = [
  '¿Qué palabra nueva inventaron hoy? ✨',
  '¡Anota ese chismecito antes de que se olvide!',
  'Toca el botón + para guardar un recuerdo 💛',
  '¿Ya probaron los stickers con audio?',
  'Este cuaderno es solo de ustedes dos 📖',
];

export const CharacterStage: React.FC<CharacterStageProps> = ({ theme, partnerName }) => {
  const [hopping, setHopping] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [lineIndex, setLineIndex] = useState(0);

  if (!theme) return null;

  const mode = theme.displayMode ?? 'both';
  const showBackdrop = mode === 'both' || mode === 'backdrop';
  const showMascot = mode === 'both' || mode === 'mascot';
  const mascotSrc = theme.mascotUrl || theme.imageUrl;
  const backdropSrc = theme.backdropUrl || theme.imageUrl;
  const isGif = Boolean(mascotSrc?.toLowerCase().endsWith('.gif'));

  const handleTapMascot = () => {
    setHopping(true);
    const lines = partnerName
      ? [...MASCOT_LINES, `¿Ya dejaste una nota para ${partnerName}? 💌`]
      : MASCOT_LINES;
    setBubble(lines[lineIndex % lines.length]);
    setLineIndex((i) => i + 1);
    window.setTimeout(() => setHopping(false), 540);
    window.setTimeout(() => setBubble(null), 3200);
  };

  return (
    <>
      {/* 1. FONDO ATMOSFÉRICO INTEGRADO AL PAPEL */}
      {showBackdrop && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {/* Auras suaves con color principal y secundario del personaje */}
          <div
            className="absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-25"
            style={{ backgroundColor: theme.accent }}
          />
          <div
            className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-20"
            style={{ backgroundColor: theme.accentSecondary || theme.accent }}
          />

          {/* Ilustración o banner panorámico difuminado con máscara suave */}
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

      {/* 2. MASCOTA ANIMADA INTERACTIVA EN LA ESQUINA */}
      {showMascot && (
        <div className="fixed right-3 bottom-22 z-30 flex flex-col items-end sm:right-6 sm:bottom-8">
          {bubble && (
            <div className="glass-dock animate-sheet-up mb-2 max-w-[210px] rounded-2xl rounded-br-sm px-3 py-2 text-[11px] font-semibold leading-snug shadow-lg">
              {bubble}
            </div>
          )}

          <button
            type="button"
            onClick={handleTapMascot}
            title={`${theme.name} — ¡Tócame!`}
            aria-label={`Mascota ${theme.name}`}
            className={`group relative flex items-center justify-center transition focus:outline-none ${
              hopping ? 'animate-mascot-hop' : 'animate-mascot-bob'
            }`}
          >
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
