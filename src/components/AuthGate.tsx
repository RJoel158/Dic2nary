import React, { useState } from 'react';
import { ArrowRight, Fingerprint, Lock, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { registerBiometricPasskey, verifyBiometricPasskey } from '../lib/biometric';
import type { UserId, UserProfile } from '../types';
import { UserAvatar } from './UserAvatar';

interface AuthGateProps {
  notebookTitle: string;
  inviteTitle?: string | null;
  users: Record<UserId, UserProfile>;
  hasActiveSession: boolean;
  sessionEmail?: string | null;
  biometricSupported: boolean;
  biometricEnabled: boolean;
  onUnlocked: () => void;
  onBiometricEnabledChange: (enabled: boolean) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  notebookTitle,
  inviteTitle,
  users,
  hasActiveSession,
  sessionEmail,
  biometricSupported,
  biometricEnabled,
  onUnlocked,
  onBiometricEnabledChange,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(inviteTitle ? 'signup' : 'login');
  const [showPasswordForm, setShowPasswordForm] = useState(!hasActiveSession || !biometricEnabled);
  const [email, setEmail] = useState(sessionEmail ?? '');
  const [password, setPassword] = useState('');
  const [enableBioOnSignIn, setEnableBioOnSignIn] = useState(biometricSupported);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleBiometricUnlock = async () => {
    setError(null);
    setBusy(true);
    try {
      const ok = await verifyBiometricPasskey();
      if (ok) {
        onUnlocked();
      } else {
        setError('No se pudo verificar tu huella. Intenta de nuevo.');
      }
    } catch {
      setError('Verificación biométrica cancelada o no disponible.');
    } finally {
      setBusy(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      onUnlocked();
      return;
    }

    setError(null);
    setInfo(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;

        if (enableBioOnSignIn && biometricSupported && data.user) {
          try {
            const registered = await registerBiometricPasskey(
              data.user.id,
              data.user.email || email.trim()
            );
            if (registered) onBiometricEnabledChange(true);
          } catch {
            // Si el usuario cancela el registro de huella, igual dejamos entrar
          }
        }
        onUnlocked();
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          if (enableBioOnSignIn && biometricSupported) {
            try {
              const registered = await registerBiometricPasskey(
                data.user.id,
                data.user.email || email.trim()
              );
              if (registered) onBiometricEnabledChange(true);
            } catch {
              // Ignorar si cancela huella
            }
          }
          onUnlocked();
        } else {
          setInfo(
            '¡Cuenta creada! Revisa tu correo para confirmar tu cuenta y luego inicia sesión.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al iniciar sesión.';
      setError(
        msg.includes('Invalid login credentials')
          ? 'Correo o contraseña incorrectos.'
          : msg
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-page-enter mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-6 py-12">
      {/* Cabecera íntima con sus 2 fotos de perfil */}
      <div className="flex flex-1 flex-col justify-center space-y-8">
        <div className="space-y-4 text-center">
          <div className="flex items-center justify-center -space-x-3">
            <UserAvatar
              user={users.user_a}
              size="lg"
              className="ring-4"
            />
            <UserAvatar
              user={users.user_b}
              size="lg"
              className="ring-4"
            />
          </div>
          <div>
            {inviteTitle ? (
              <div className="accent-soft-badge mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold">
                💌 Te invitaron a unirte a “{inviteTitle}”
              </div>
            ) : (
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-50">
                Espacio privado para dos
              </p>
            )}
            <h1 className="font-heading mt-1 text-4xl font-bold tracking-tight">
              {inviteTitle || notebookTitle}
            </h1>
          </div>
        </div>

        {/* MODO HUELLA / FACE ID DIRECTO (cuando ya hay sesión activa de Supabase) */}
        {hasActiveSession && biometricEnabled && !showPasswordForm ? (
          <div className="space-y-5 text-center">
            <p className="text-xs opacity-65">
              Sesión lista para <strong>{sessionEmail}</strong>
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBiometricUnlock()}
              className="accent-btn mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-full shadow-xl transition active:scale-95 disabled:opacity-60"
              aria-label="Entrar con huella o Face ID"
            >
              <Fingerprint className={`h-10 w-10 ${busy ? 'animate-pulse' : ''}`} />
            </button>
            <p className="text-sm font-semibold">
              {busy ? 'Verificando identidad...' : 'Toca para entrar con huella / Face ID'}
            </p>

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

            <button
              type="button"
              onClick={() => setShowPasswordForm(true)}
              className="text-xs font-medium underline underline-offset-4 opacity-60 hover:opacity-100"
            >
              Entrar con otra cuenta
            </button>
          </div>
        ) : (
          /* MODO SUPABASE AUTH (Correo + contraseña limpio, sin cajas pesadas) */
          <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-5">
            <div className="flex justify-center gap-6 border-b ink-divider pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`border-b-2 pb-1.5 transition ${
                  mode === 'login' ? 'opacity-100' : 'border-transparent opacity-45'
                }`}
                style={
                  mode === 'login'
                    ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                    : undefined
                }
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`border-b-2 pb-1.5 transition ${
                  mode === 'signup' ? 'opacity-100' : 'border-transparent opacity-45'
                }`}
                style={
                  mode === 'signup'
                    ? { borderColor: 'var(--accent)', color: 'var(--accent)' }
                    : undefined
                }
              >
                Crear cuenta
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 opacity-45" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu correo electrónico"
                  className="w-full border-b ink-divider bg-transparent py-2.5 pl-7 text-sm outline-none focus:border-amber-600"
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-0 h-4 w-4 -translate-y-1/2 opacity-45" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña (mín. 6 caracteres)"
                  className="w-full border-b ink-divider bg-transparent py-2.5 pl-7 text-sm outline-none focus:border-amber-600"
                />
              </div>
            </div>

            {biometricSupported && (
              <label className="flex cursor-pointer items-center gap-2.5 text-xs opacity-80">
                <input
                  type="checkbox"
                  checked={enableBioOnSignIn}
                  onChange={(e) => setEnableBioOnSignIn(e.target.checked)}
                  className="h-4 w-4 accent-amber-600"
                />
                <Fingerprint className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span>Activar acceso rápido con huella / Face ID</span>
              </label>
            )}

            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            {info && <p className="text-xs font-medium text-emerald-700">{info}</p>}

            <button
              type="submit"
              disabled={busy}
              className="accent-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-md disabled:opacity-50"
            >
              {busy
                ? 'Conectando...'
                : mode === 'login'
                  ? 'Entrar a Dic2nary'
                  : 'Crear mi cuenta'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {hasActiveSession && biometricEnabled && (
              <button
                type="button"
                onClick={() => setShowPasswordForm(false)}
                className="block w-full text-center text-xs font-medium underline underline-offset-4 opacity-60 hover:opacity-100"
              >
                Volver a entrar con huella
              </button>
            )}
          </form>
        )}
      </div>

      <p className="text-center text-[11px] opacity-45">
        Protegido con Supabase Auth · Biometría local del dispositivo
      </p>
    </div>
  );
};
