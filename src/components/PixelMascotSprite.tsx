import React from 'react';
import type { PixelMascotId } from '../types';

interface PixelMascotSpriteProps {
  spriteId: PixelMascotId;
  className?: string;
}

export const PixelMascotSprite: React.FC<PixelMascotSpriteProps> = ({
  spriteId,
  className = 'h-16 w-16',
}) => {
  if (spriteId === 'snoopy') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`sticker-cutout ${className}`}
        aria-label="Snoopy pixel art"
      >
        {/* Cola que se mueve */}
        <g className="px-tail">
          <rect x="12" y="9" width="2" height="1" fill="#1f1d1a" />
          <rect x="13" y="8" width="1" height="1" fill="#1f1d1a" />
        </g>
        {/* Cabeza blanca y hocico */}
        <rect x="2" y="3" width="8" height="5" fill="#ffffff" />
        <rect x="1" y="4" width="2" height="3" fill="#ffffff" />
        <rect x="3" y="2" width="6" height="1" fill="#ffffff" />
        {/* Nariz negra */}
        <rect x="1" y="4" width="1" height="1" fill="#1f1d1a" />
        {/* Ojo que parpadea */}
        <rect x="4" y="4" width="1" height="1" fill="#1f1d1a" className="px-eye" />
        {/* Oreja negra que se mece */}
        <g className="px-ear-r">
          <rect x="7" y="4" width="3" height="4" fill="#1f1d1a" />
          <rect x="8" y="8" width="2" height="1" fill="#1f1d1a" />
        </g>
        {/* Collar rojo */}
        <rect x="5" y="8" width="5" height="1" fill="#dc2626" />
        {/* Cuerpo blanco */}
        <rect x="5" y="9" width="7" height="4" fill="#ffffff" />
        <rect x="10" y="10" width="2" height="2" fill="#1f1d1a" />
        {/* Patitas caminando */}
        <rect x="5" y="13" width="2" height="2" fill="#ffffff" className="px-foot-l" />
        <rect x="9" y="13" width="2" height="2" fill="#ffffff" className="px-foot-r" />
        <rect x="5" y="14" width="2" height="1" fill="#1f1d1a" className="px-foot-l" />
        <rect x="9" y="14" width="2" height="1" fill="#1f1d1a" className="px-foot-r" />
      </svg>
    );
  }

  if (spriteId === 'hellokitty') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`sticker-cutout ${className}`}
        aria-label="Hello Kitty pixel art"
      >
        {/* Orejas */}
        <rect x="3" y="2" width="2" height="2" fill="#ffffff" />
        <rect x="11" y="2" width="2" height="2" fill="#ffffff" />
        {/* Cabeza */}
        <rect x="3" y="4" width="10" height="5" fill="#ffffff" />
        <rect x="4" y="3" width="8" height="1" fill="#ffffff" />
        {/* Moño rojo animado */}
        <g className="px-ear-r">
          <rect x="10" y="2" width="2" height="2" fill="#e11d48" />
          <rect x="12" y="3" width="2" height="2" fill="#e11d48" />
          <rect x="11" y="3" width="1" height="1" fill="#fb7185" />
        </g>
        {/* Ojos parpadeando + nariz amarilla */}
        <rect x="5" y="6" width="1" height="1" fill="#1f1d1a" className="px-eye" />
        <rect x="10" y="6" width="1" height="1" fill="#1f1d1a" className="px-eye" />
        <rect x="7" y="7" width="2" height="1" fill="#facc15" />
        {/* Bigotes */}
        <rect x="2" y="6" width="1" height="1" fill="#374151" />
        <rect x="2" y="8" width="1" height="1" fill="#374151" />
        <rect x="13" y="6" width="1" height="1" fill="#374151" />
        <rect x="13" y="8" width="1" height="1" fill="#374151" />
        {/* Overol azul/rosa */}
        <rect x="4" y="9" width="8" height="4" fill="#e11d48" />
        <rect x="5" y="9" width="6" height="1" fill="#f472b6" />
        {/* Patitas */}
        <rect x="5" y="13" width="2" height="2" fill="#ffffff" className="px-foot-l" />
        <rect x="9" y="13" width="2" height="2" fill="#ffffff" className="px-foot-r" />
      </svg>
    );
  }

  if (spriteId === 'kuromi') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`sticker-cutout ${className}`}
        aria-label="Kuromi pixel art"
      >
        {/* Orejas de bufón negras con pompones */}
        <g className="px-ear-l">
          <rect x="2" y="1" width="2" height="4" fill="#1e1b2e" />
          <rect x="1" y="1" width="1" height="1" fill="#f472b6" />
        </g>
        <g className="px-ear-r">
          <rect x="12" y="1" width="2" height="4" fill="#1e1b2e" />
          <rect x="14" y="1" width="1" height="1" fill="#f472b6" />
        </g>
        {/* Capucha negra */}
        <rect x="3" y="4" width="10" height="5" fill="#1e1b2e" />
        {/* Calaverita rosa en la frente */}
        <rect x="7" y="4" width="2" height="2" fill="#f472b6" />
        {/* Carita blanca */}
        <rect x="4" y="6" width="8" height="3" fill="#ffffff" />
        <rect x="5" y="7" width="1" height="1" fill="#1e1b2e" className="px-eye" />
        <rect x="10" y="7" width="1" height="1" fill="#1e1b2e" className="px-eye" />
        <rect x="7" y="8" width="2" height="1" fill="#f472b6" />
        {/* Cuello de bufón lila + cuerpo */}
        <rect x="4" y="9" width="8" height="1" fill="#c084fc" />
        <rect x="5" y="10" width="6" height="3" fill="#ffffff" />
        {/* Patitas */}
        <rect x="5" y="13" width="2" height="2" fill="#1e1b2e" className="px-foot-l" />
        <rect x="9" y="13" width="2" height="2" fill="#1e1b2e" className="px-foot-r" />
      </svg>
    );
  }

  if (spriteId === 'cinnamoroll') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`sticker-cutout ${className}`}
        aria-label="Cinnamoroll pixel art"
      >
        {/* Orejas largas que aletean */}
        <g className="px-ear-l">
          <rect x="0" y="5" width="4" height="3" fill="#ffffff" />
          <rect x="1" y="8" width="3" height="1" fill="#dbeafe" />
        </g>
        <g className="px-ear-r">
          <rect x="12" y="5" width="4" height="3" fill="#ffffff" />
          <rect x="12" y="8" width="3" height="1" fill="#dbeafe" />
        </g>
        {/* Cabeza y cuerpo esponjoso */}
        <rect x="4" y="4" width="8" height="5" fill="#ffffff" />
        <rect x="5" y="3" width="6" height="1" fill="#ffffff" />
        <rect x="5" y="9" width="6" height="4" fill="#ffffff" />
        {/* Ojos azules + mejillas rosadas */}
        <rect x="6" y="6" width="1" height="1" fill="#2563eb" className="px-eye" />
        <rect x="9" y="6" width="1" height="1" fill="#2563eb" className="px-eye" />
        <rect x="5" y="7" width="1" height="1" fill="#fda4af" />
        <rect x="10" y="7" width="1" height="1" fill="#fda4af" />
        {/* Patitas */}
        <rect x="5" y="13" width="2" height="2" fill="#ffffff" className="px-foot-l" />
        <rect x="9" y="13" width="2" height="2" fill="#ffffff" className="px-foot-r" />
      </svg>
    );
  }

  if (spriteId === 'mymelody') {
    return (
      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`sticker-cutout ${className}`}
        aria-label="My Melody pixel art"
      >
        {/* Orejas rosas (una doblada) */}
        <g className="px-ear-l">
          <rect x="4" y="1" width="2" height="4" fill="#f472b6" />
        </g>
        <g className="px-ear-r">
          <rect x="10" y="2" width="2" height="3" fill="#f472b6" />
          <rect x="12" y="3" width="2" height="2" fill="#f472b6" />
        </g>
        {/* Capucha rosa */}
        <rect x="3" y="4" width="10" height="5" fill="#f472b6" />
        {/* Flor blanca */}
        <rect x="10" y="4" width="2" height="2" fill="#ffffff" />
        <rect x="10" y="4" width="1" height="1" fill="#facc15" />
        {/* Carita blanca */}
        <rect x="5" y="5" width="6" height="4" fill="#ffffff" />
        <rect x="6" y="6" width="1" height="1" fill="#1f1d1a" className="px-eye" />
        <rect x="9" y="6" width="1" height="1" fill="#1f1d1a" className="px-eye" />
        <rect x="7" y="7" width="2" height="1" fill="#facc15" />
        {/* Cuerpo */}
        <rect x="5" y="9" width="6" height="4" fill="#f472b6" />
        <rect x="5" y="13" width="2" height="2" fill="#ffffff" className="px-foot-l" />
        <rect x="9" y="13" width="2" height="2" fill="#ffffff" className="px-foot-r" />
      </svg>
    );
  }

  // Kirby pixel art animado
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`sticker-cutout ${className}`}
      aria-label="Kirby pixel art"
    >
      <g className="px-squish">
        <rect x="4" y="3" width="8" height="1" fill="#f9a8d4" />
        <rect x="3" y="4" width="10" height="7" fill="#f9a8d4" />
        <rect x="2" y="6" width="12" height="3" fill="#f9a8d4" />
        <rect x="4" y="11" width="8" height="1" fill="#f9a8d4" />
        {/* Ojos brillantes + mejillas */}
        <rect x="6" y="5" width="1" height="2" fill="#1e3a8a" className="px-eye" />
        <rect x="9" y="5" width="1" height="2" fill="#1e3a8a" className="px-eye" />
        <rect x="4" y="7" width="2" height="1" fill="#f43f5e" />
        <rect x="10" y="7" width="2" height="1" fill="#f43f5e" />
      </g>
      {/* Zapatitos rojos caminando */}
      <rect x="3" y="12" width="4" height="2" fill="#e11d48" className="px-foot-l" />
      <rect x="9" y="12" width="4" height="2" fill="#e11d48" className="px-foot-r" />
    </svg>
  );
};
