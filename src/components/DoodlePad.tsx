import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Save } from 'lucide-react';

interface DoodlePadProps {
  initialDataUrl?: string;
  onSave: (dataUrl?: string) => void;
}

const PEN_COLORS = ['#2c221e', '#c2410c', '#be185d', '#2563eb', '#16a34a', '#9333ea'];

export const DoodlePad: React.FC<DoodlePadProps> = ({ initialDataUrl, onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState(PEN_COLORS[0]);
  const [size, setSize] = useState(3);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = initialDataUrl;
    }
  }, [initialDataUrl]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setDrawing(true);
    setDirty(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setDirty(false);
    onSave(undefined);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL('image/png'));
    setDirty(false);
  };

  return (
    <div className="space-y-4">
      <canvas
        ref={canvasRef}
        width={600}
        height={280}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full touch-none rounded-2xl border border-dashed ink-divider bg-white/55 cursor-crosshair"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-6 w-6 rounded-full border-2 transition ${
                color === c ? 'scale-115 border-amber-400' : 'border-white/80'
              }`}
              aria-label={`Color ${c}`}
            />
          ))}
          <button
            type="button"
            onClick={() => setSize((s) => (s === 2 ? 5 : s === 5 ? 9 : 2))}
            className="subtle-surface ml-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            title="Cambiar grosor"
          >
            {size === 2 ? 'Fino' : size === 5 ? 'Medio' : 'Grueso'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold opacity-70 hover:bg-black/5 hover:opacity-100"
          >
            <Eraser className="h-3.5 w-3.5" />
            Borrar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty}
            className="accent-btn inline-flex h-9 items-center gap-1 rounded-full px-4 text-xs font-semibold disabled:opacity-35"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
};
