import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Brush,
  Eraser,
  Hand,
  Highlighter,
  PenTool,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import { hapticLight, hapticSuccess } from '../lib/haptics';
import { uploadMediaFile } from '../lib/supabase';

interface DoodlePadProps {
  initialDataUrl?: string;
  onSave: (dataUrl?: string) => void;
  onBack?: () => void;
}

type ToolId = 'pen' | 'marker' | 'brush' | 'eraser' | 'pan';

const CANVAS_W = 2400;
const CANVAS_H = 2400;
const MAX_HISTORY = 20;

const SWATCHES = [
  '#1f1d1a',
  '#ffffff',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#92400e',
  '#64748b',
];

export const DoodlePad: React.FC<DoodlePadProps> = ({ initialDataUrl, onSave, onBack }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const [tool, setTool] = useState<ToolId>('pen');
  const [color, setColor] = useState('#1f1d1a');
  const [size, setSize] = useState(6);
  const [opacity, setOpacity] = useState(1);
  const [panelOpen, setPanelOpen] = useState(false);

  // Pan & Zoom sobre el lienzo gigante 2400x2400
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: -800, y: -760 });
  const panStartRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  const [drawing, setDrawing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Historial Deshacer / Rehacer
  const historyRef = useRef<ImageData[]>([]);
  const historyIndexRef = useRef(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, []);

  const pushSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    next.push(snap);
    if (next.length > MAX_HISTORY) next.shift();
    historyRef.current = next;
    historyIndexRef.current = next.length - 1;
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  // Centrar el lienzo grande al abrir
  const centerBoard = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    setZoom(1);
    setOffset({
      x: Math.round((rect.width - CANVAS_W) / 2),
      y: Math.round((rect.height - CANVAS_H) / 2),
    });
  }, []);

  useEffect(() => {
    centerBoard();
  }, [centerBoard]);

  // Cargar dibujo guardado
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (initialDataUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // Si la imagen anterior era más pequeña, la centramos en el lienzo grande
        const dx = Math.round((canvas.width - img.width) / 2);
        const dy = Math.round((canvas.height - img.height) / 2);
        if (img.width === canvas.width && img.height === canvas.height) {
          ctx.drawImage(img, 0, 0);
        } else {
          ctx.drawImage(img, dx, dy);
        }
        historyRef.current = [];
        historyIndexRef.current = -1;
        pushSnapshot();
      };
      img.src = initialDataUrl;
    } else {
      historyRef.current = [];
      historyIndexRef.current = -1;
      pushSnapshot();
    }
  }, [initialDataUrl, pushSnapshot]);

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    historyIndexRef.current -= 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setDirty(true);
    syncHistoryFlags();
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    historyIndexRef.current += 1;
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setDirty(true);
    syncHistoryFlags();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setPanelOpen(false);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === 'pan') {
      panStartRef.current = {
        px: e.clientX,
        py: e.clientY,
        ox: offset.x,
        oy: offset.y,
      };
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    const { x, y } = getCanvasPoint(e);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(10, size * 2);
      ctx.shadowBlur = 0;
    } else if (tool === 'marker') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.globalAlpha = Math.min(opacity, 0.42);
      ctx.lineWidth = Math.max(12, size * 2.2);
      ctx.shadowBlur = 0;
    } else if (tool === 'brush') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.globalAlpha = opacity;
      ctx.lineWidth = size * 1.4;
      ctx.shadowColor = color;
      ctx.shadowBlur = Math.max(6, size * 1.2);
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.globalAlpha = opacity;
      ctx.lineWidth = size;
      ctx.shadowBlur = 0;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Punto inicial para toques cortos
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();

    setDrawing(true);
    setDirty(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'pan') {
      const start = panStartRef.current;
      if (!start) return;
      setOffset({
        x: start.ox + (e.clientX - start.px),
        y: start.oy + (e.clientY - start.py),
      });
      return;
    }

    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (tool === 'pan') {
      panStartRef.current = null;
      return;
    }
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (ctx) ctx.restore();
    setDrawing(false);
    pushSnapshot();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pushSnapshot();
    setDirty(false);
    hapticLight();
    onSave(undefined);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    hapticSuccess();
    setDirty(false);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          void uploadMediaFile(blob, 'words', 'webp').then((url) => onSave(url));
        } else {
          onSave(canvas.toDataURL('image/png'));
        }
      },
      'image/webp',
      0.82
    );
  };

  const tools: { id: ToolId; label: string; icon: React.ReactNode }[] = [
    { id: 'pen', label: 'Pluma', icon: <PenTool className="h-4 w-4" /> },
    { id: 'marker', label: 'Marcador', icon: <Highlighter className="h-4 w-4" /> },
    { id: 'brush', label: 'Pincel suave', icon: <Brush className="h-4 w-4" /> },
    { id: 'eraser', label: 'Borrador', icon: <Eraser className="h-4 w-4" /> },
    { id: 'pan', label: 'Mover lienzo', icon: <Hand className="h-4 w-4" /> },
  ];

  return (
    <div
      ref={viewportRef}
      className="fixed inset-0 z-30 overflow-hidden select-none"
      style={{ backgroundColor: 'var(--bg-page)' }}
    >
      {/* Lienzo gigante 2400×2400 con Pan y Zoom */}
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          width: `${CANVAS_W}px`,
          height: `${CANVAS_H}px`,
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
        className={`touch-none bg-white/85 shadow-inner ${
          tool === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
        }`}
      />

      {/* HEADER MÍNIMO FLOTANTE (debajo de safe-area, sin estorbar al lienzo) */}
      <div className="pointer-events-none fixed top-0 right-0 left-0 z-40 flex items-center justify-between px-4 pt-[max(4.2rem,calc(3.6rem+env(safe-area-inset-top)))]">
        <div className="glass-dock pointer-events-auto inline-flex h-10 items-center gap-2 rounded-full pr-4 pl-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/10"
              title="Volver al recorrido"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <span className="font-heading text-xs font-bold">Pizarra</span>
          <span className="text-[10px] opacity-55">{Math.round(zoom * 100)}%</span>
        </div>

        <div className="glass-dock pointer-events-auto inline-flex h-10 items-center gap-1 rounded-full px-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10 disabled:opacity-30"
            title="Deshacer"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/10 disabled:opacity-30"
            title="Rehacer"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="flex h-8 w-8 items-center justify-center rounded-full text-rose-600 hover:bg-rose-500/10"
            title="Limpiar toda la pizarra"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty}
            className="accent-btn ml-0.5 inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold disabled:opacity-40"
          >
            <Save className="h-3.5 w-3.5" />
            {savedToast ? '¡Listo!' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* BARRA VERTICAL DE HERRAMIENTAS A UN COSTADO (IZQUIERDA) */}
      <div className="fixed top-1/2 left-3 z-40 flex -translate-y-1/2 flex-col items-center gap-1.5">
        <div className="glass-dock flex flex-col items-center gap-1 rounded-full p-1.5">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              title={t.label}
              aria-label={t.label}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-90 ${
                tool === t.id ? 'accent-btn shadow-xs' : 'opacity-70 hover:bg-black/5 hover:opacity-100'
              }`}
            >
              {t.icon}
            </button>
          ))}

          <div className="my-0.5 h-px w-6 bg-black/10" />

          {/* Botón de color + grosor + opacidad */}
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            title="Colores, grosor y opacidad"
            aria-label="Colores, grosor y opacidad"
            className={`relative flex h-10 w-10 items-center justify-center rounded-full transition active:scale-90 ${
              panelOpen ? 'ring-2 ring-amber-500' : ''
            }`}
          >
            <span
              style={{ backgroundColor: color, opacity }}
              className="h-6 w-6 rounded-full border-2 border-white shadow-sm"
            />
            <SlidersHorizontal className="absolute right-0.5 bottom-0.5 h-3 w-3 opacity-70" />
          </button>
        </div>

        {/* Zoom compacto debajo de la barra lateral */}
        <div className="glass-dock flex flex-col items-center gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.2).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center rounded-full opacity-75 hover:opacity-100"
            title="Acercar"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={centerBoard}
            className="flex h-7 w-8 items-center justify-center rounded-full opacity-65 hover:opacity-100"
            title="Centrar pizarra"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.2).toFixed(2))))}
            className="flex h-8 w-8 items-center justify-center rounded-full opacity-75 hover:opacity-100"
            title="Alejar"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* PANEL FLOTANTE DE COLORES, GROSOR Y OPACIDAD JUNTO A LA BARRA LATERAL */}
      {panelOpen && (
        <div className="card-surface animate-sheet-up fixed top-1/2 left-18 z-40 w-64 -translate-y-1/2 space-y-4 rounded-3xl p-4 shadow-2xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider opacity-60">Color</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold">
                <span>Personalizado</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => {
                    setColor(e.target.value);
                    if (tool === 'eraser' || tool === 'pan') setTool('pen');
                  }}
                  className="h-6 w-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
              </label>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setColor(c);
                    if (tool === 'eraser' || tool === 'pan') setTool('pen');
                  }}
                  style={{ backgroundColor: c }}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === c ? 'scale-115 border-amber-500 shadow' : 'border-black/15'
                  }`}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold opacity-70">Grosor</span>
              <span className="font-mono text-[11px] font-bold">{size}px</span>
            </div>
            <input
              type="range"
              min={1}
              max={48}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold opacity-70">Opacidad</span>
              <span className="font-mono text-[11px] font-bold">{Math.round(opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round(opacity * 100)}
              onChange={(e) => setOpacity(Number(e.target.value) / 100)}
              className="w-full accent-amber-600"
            />
          </div>
        </div>
      )}
    </div>
  );
};
