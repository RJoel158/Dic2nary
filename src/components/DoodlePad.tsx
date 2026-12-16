import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Save } from 'lucide-react';

interface DoodlePadProps {
  initialDataUrl?: string;
  onSave: (dataUrl?: string) => void;
}

const PEN_COLORS = ['#1f1d1a', '#dc2626', '#db2777', '#2563eb', '#16a34a', '#9333ea', '#f59e0b'];

export const DoodlePad: React.FC<DoodlePadProps> = ({ initialDataUrl, onSave }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState(PEN_COLORS[0]);
  const [size, setSize] = useState(4);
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
    <div className="flex flex-1 flex-col gap-3">
      {/* Pizarra amplia a pantalla completa */}
      <div className="card-surface relative flex-1 overflow-hidden rounded-[28px] shadow-sm">
        <canvas
          ref={canvasRef}
          width={900}
          height={980}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="h-[52dvh] min-h-[340px] w-full touch-none bg-white/90 cursor-crosshair sm:h-[58dvh]"
        />
      </div>

      {/* Barra compacta de colores y acciones */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-7 w-7 rounded-full border-2 transition ${
                color === c ? 'scale-115 border-amber-400 shadow-xs' : 'border-white/85'
              }`}
              aria-label={`Color ${c}`}
            />
          ))}
          <button
            type="button"
            onClick={() => setSize((s) => (s === 3 ? 6 : s === 6 ? 12 : 3))}
            className="subtle-surface ml-1 rounded-full px-3 py-1.5 text-[11px] font-semibold"
            title="Cambiar grosor del trazo"
          >
            {size === 3 ? 'Fino' : size === 6 ? 'Medio' : 'Grueso'}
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
            className="accent-btn inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold shadow-xs disabled:opacity-35"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar pizarra
          </button>
        </div>
      </div>
    </div>
  );
};
