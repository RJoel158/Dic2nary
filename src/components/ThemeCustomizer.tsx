import React, { useState } from 'react';
import { Download, Palette, RotateCcw, Sparkles, Type, User, X } from 'lucide-react';
import { FONTS, PALETTES, PAPERS } from '../data/themes';
import type { PaletteId, ThemeConfig, UserId, UserProfile } from '../types';

interface ThemeCustomizerProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  users: Record<UserId, UserProfile>;
  onUpdateProfile: (userId: UserId, patch: Partial<UserProfile>) => void;
  onExportJson: () => void;
  onResetDemo: () => void;
}

type CustomizerTab = 'style' | 'profiles' | 'data';

export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({
  open,
  onClose,
  theme,
  onUpdateTheme,
  users,
  onUpdateProfile,
  onExportJson,
  onResetDemo,
}) => {
  const [section, setSection] = useState<CustomizerTab>('style');

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:justify-end sm:p-0"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card-surface animate-sheet-up flex max-h-[88dvh] w-full flex-col rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl sm:p-6"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-heading text-xl font-bold">Personalizar</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 hover:bg-black/10"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pestañas limpias para no saturar */}
        <div className="subtle-surface mb-5 grid grid-cols-3 rounded-full p-1">
          {(
            [
              { id: 'style', label: 'Estilo' },
              { id: 'profiles', label: 'Nosotros' },
              { id: 'data', label: 'Datos' },
            ] as { id: CustomizerTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`rounded-full py-1.5 text-xs font-semibold transition ${
                section === t.id ? 'accent-btn shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto pr-0.5 space-y-6">
          {/* TAB 1: ESTILO (Paleta, Papel, Fuente) */}
          {section === 'style' && (
            <>
              <section className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  Paleta de color
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(PALETTES) as PaletteId[]).map((pid) => {
                    const p = PALETTES[pid];
                    const active = theme.palette === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onUpdateTheme({ palette: pid })}
                        className={`flex items-center justify-between rounded-2xl border p-3 text-left transition active:scale-[0.98] ${
                          active
                            ? 'ring-2 ring-amber-500 border-transparent subtle-surface'
                            : 'border-black/12 hover:bg-black/5'
                        }`}
                      >
                        <span className="text-xs font-semibold">{p.name}</span>
                        <span className="flex -space-x-1">
                          {p.preview.map((hex, i) => (
                            <span
                              key={i}
                              style={{ backgroundColor: hex }}
                              className="h-4 w-4 rounded-full border border-black/15"
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  Textura de papel
                </h3>
                <div className="flex flex-wrap gap-2">
                  {PAPERS.map((paper) => {
                    const active = theme.paper === paper.id;
                    return (
                      <button
                        key={paper.id}
                        type="button"
                        onClick={() => onUpdateTheme({ paper: paper.id })}
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                          active ? 'accent-btn border-transparent' : 'border-black/12 hover:bg-black/5'
                        }`}
                      >
                        {paper.name}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  <Type className="h-3.5 w-3.5" /> Tipografía
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {FONTS.map((f) => {
                    const active = theme.font === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateTheme({ font: f.id })}
                        style={{ fontFamily: f.heading }}
                        className={`rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition ${
                          active
                            ? 'ring-2 ring-amber-500 border-transparent subtle-surface'
                            : 'border-black/12 hover:bg-black/5'
                        }`}
                      >
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* TAB 2: NOSOTROS (Portada + Los 2 miembros) */}
          {section === 'profiles' && (
            <>
              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  <Sparkles className="h-3.5 w-3.5" /> Portada
                </h3>
                <input
                  type="text"
                  value={theme.notebookTitle}
                  onChange={(e) => onUpdateTheme({ notebookTitle: e.target.value })}
                  placeholder="Nombre del diccionario"
                  className="w-full rounded-2xl border border-black/15 bg-transparent px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  value={theme.notebookSubtitle}
                  onChange={(e) => onUpdateTheme({ notebookSubtitle: e.target.value })}
                  placeholder="Subtítulo o frase de ustedes"
                  className="w-full rounded-2xl border border-black/15 bg-transparent px-3.5 py-2.5 text-xs outline-none focus:border-amber-500"
                />
              </section>

              <section className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
                  <User className="h-3.5 w-3.5" /> Los 2 miembros
                </h3>
                {(['user_a', 'user_b'] as UserId[]).map((uid, idx) => {
                  const u = users[uid];
                  return (
                    <div key={uid} className="subtle-surface flex items-center gap-2.5 rounded-2xl p-2.5">
                      <input
                        type="text"
                        value={u.avatar}
                        onChange={(e) => onUpdateProfile(uid, { avatar: e.target.value || '🙂' })}
                        maxLength={4}
                        className="card-surface h-11 w-12 rounded-xl text-center text-xl outline-none"
                        title={`Avatar ${idx + 1}`}
                      />
                      <input
                        type="text"
                        value={u.name}
                        onChange={(e) => onUpdateProfile(uid, { name: e.target.value })}
                        className="card-surface h-11 flex-1 rounded-xl px-3 text-sm font-semibold outline-none"
                        placeholder={`Persona ${idx + 1}`}
                      />
                    </div>
                  );
                })}
              </section>
            </>
          )}

          {/* TAB 3: DATOS (Respaldo y Reinicio) */}
          {section === 'data' && (
            <section className="space-y-3">
              <p className="text-xs leading-relaxed opacity-70">
                Puedes descargar una copia completa de todas sus palabras, stickers y notas en formato
                JSON en cualquier momento.
              </p>
              <button
                type="button"
                onClick={onExportJson}
                className="subtle-surface inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition hover:brightness-95"
              >
                <Download className="h-4 w-4" />
                Descargar respaldo JSON
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 py-3 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10"
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar datos de ejemplo
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
