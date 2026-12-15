import React, { useState } from 'react';
import { ArrowRight, BookPlus, Link2, Sparkles } from 'lucide-react';
import {
  extractJoinCode,
  fetchSpaceSummary,
  generateSpaceCode,
} from '../lib/supabase';

interface SpaceLobbyProps {
  userEmail?: string | null;
  onCreateSpace: (spaceId: string, title: string) => Promise<void>;
  onJoinSpace: (spaceId: string) => Promise<void>;
}

export const SpaceLobby: React.FC<SpaceLobbyProps> = ({
  userEmail,
  onCreateSpace,
  onJoinSpace,
}) => {
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [title, setTitle] = useState('Nuestro Dic2nary');
  const [joinInput, setJoinInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const code = generateSpaceCode();
      await onCreateSpace(code, title.trim() || 'Nuestro Dic2nary');
    } catch {
      setError('No se pudo crear el diccionario. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = extractJoinCode(joinInput);
    if (!code) {
      setError('Pega el link de invitación o el código del diccionario.');
      return;
    }
    setBusy(true);
    try {
      const summary = await fetchSpaceSummary(code);
      if (!summary.exists) {
        setError('No encontramos ningún diccionario con ese link o código.');
        setBusy(false);
        return;
      }
      await onJoinSpace(code);
    } catch {
      setError('No se pudo verificar el código. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-page-enter mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-6 py-12">
      <div className="flex flex-1 flex-col justify-center space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] opacity-55">
            <Sparkles className="h-3.5 w-3.5" />
            {userEmail ? `Hola, ${userEmail.split('@')[0]}` : 'Bienvenido'}
          </span>
          <h1 className="font-heading text-4xl font-bold tracking-tight leading-tight">
            Empiecen su diccionario
          </h1>
          <p className="text-sm leading-relaxed opacity-70">
            Crea uno nuevo para enviarle el link a tu persona favorita, o únete si ya te mandaron una invitación.
          </p>
        </div>

        {/* Selector Crear vs Unirme */}
        <div className="subtle-surface grid grid-cols-2 rounded-full p-1">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'create' ? 'accent-btn shadow-xs' : 'opacity-70 hover:opacity-100'
            }`}
          >
            <BookPlus className="h-3.5 w-3.5" />
            Crear nuevo
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              mode === 'join' ? 'accent-btn shadow-xs' : 'opacity-70 hover:opacity-100'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            Tengo un link
          </button>
        </div>

        {mode === 'create' ? (
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-50">
                Nombre de su diccionario
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Dic2nary de Joel y ..."
                className="font-heading w-full border-b ink-divider bg-transparent py-2.5 text-2xl font-bold outline-none focus:border-amber-600"
              />
            </div>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="accent-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-md disabled:opacity-50"
            >
              {busy ? 'Creando espacio...' : 'Crear diccionario y obtener link'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => void handleJoin(e)} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-50">
                Pega el link o código de invitación
              </label>
              <input
                type="text"
                required
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="https://dic2nary.vercel.app/?join=dic-..."
                className="w-full border-b ink-divider bg-transparent py-2.5 text-sm outline-none focus:border-amber-600"
              />
            </div>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="accent-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-md disabled:opacity-50"
            >
              {busy ? 'Buscando diccionario...' : 'Unirme al diccionario'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>

      <p className="text-center text-[11px] opacity-45">
        Cada diccionario es un espacio privado compartido entre 2 cuentas.
      </p>
    </div>
  );
};
