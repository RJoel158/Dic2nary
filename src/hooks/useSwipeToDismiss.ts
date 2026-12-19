import { useRef, useState } from 'react';
import type React from 'react';
import { hapticLight } from '../lib/haptics';

/**
 * Gesto natural "deslizar hacia abajo para cerrar" para bottom sheets móviles.
 * Se aplica en la manija / cabecera del sheet para no interferir con el scroll interno.
 */
export function useSwipeToDismiss(onClose: () => void, threshold = 78) {
  const startYRef = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    startYRef.current = e.touches[0].clientY;
    setDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) {
      setDragY(dy);
    } else {
      setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    if (startYRef.current === null) return;
    const shouldClose = dragY >= threshold;
    startYRef.current = null;
    setDragging(false);
    setDragY(0);
    if (shouldClose) {
      hapticLight();
      onClose();
    }
  };

  const sheetStyle: React.CSSProperties | undefined =
    dragY > 0
      ? {
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : 'transform 200ms ease-out',
        }
      : undefined;

  const dragHandlers = {
    onTouchStart: handleTouchStart,
    onTouchMove: handleTouchMove,
    onTouchEnd: handleTouchEnd,
    onTouchCancel: handleTouchEnd,
  };

  return { dragHandlers, sheetStyle };
}
