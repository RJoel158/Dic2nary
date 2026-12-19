import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  Sparkles,
} from 'lucide-react';
import { getPublicAppOrigin, supabase } from '../lib/supabase';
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
  isPasswordRecovery?: boolean;
  onUnlocked: () => void;
  onPasswordRecoveryDone?: () => void;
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
  isPasswordRecovery = false,
  onUnlocked,
  onPasswordRecoveryDone,
  onBiometricEnabledChange,
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(inviteTitle ? 'signup' : 'login');
  const [showPasswordForm, setShowPasswordForm] = useState(!hasActiveSession || !biometricEnabled);
  const [email, setEmail] = useState(sessionEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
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
      if (isPasswordRecovery) {
        const { error: updErr } = await supabase.auth.updateUser({ password });
        if (updErr) throw updErr;
        setInfo('¡Contraseña actualizada! Ya puedes entrar.');
        onPasswordRecoveryDone?.();
        onUnlocked();
        return;
      }

      if (mode === 'reset') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: getPublicAppOrigin(),
        });
        if (resetErr) throw resetErr;
        setInfo('Te enviamos un enlace de recuperación a tu correo. Ábrelo para elegir una nueva contraseña.');
        return;
      }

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
            // Si cancela el registro de huella, igual dejamos entrar
          }
        }
        onUnlocked();
      } else {
        // Redirige siempre a la URL pública real (nunca a localhost dentro del APK) preservando ?join=
        const redirectUrl = `${getPublicAppOrigin()}${window.location.search}`;
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: redirectUrl,
          },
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
            '¡Te enviamos un correo de confirmación! Ábrelo desde tu celular para activar tu cuenta y entrar.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al iniciar sesión.';
      if (msg.includes('Invalid login credentials')) {
        setError('Correo o contraseña incorrectos.');
      } else if (msg.includes('Email not confirmed')) {
        setError('Aún falta confirmar tu correo. Revisa tu bandeja de entrada o spam.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="animate-page-enter relative mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between overflow-hidden px-5 py-10">
      {/* Resplandor cálido ambiental detrás del hero */}
      <div
        className="pointer-events-none absolute -top-16 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl opacity-35"
        style={{ backgroundColor: 'var(--accent)' }}
      />

      <div className="relative z-10 flex flex-1 flex-col justify-center space-y-7">
        {/* Hero artesanal con mini-polaroids flotantes */}
        <div className="space-y-4 text-center">
          <div className="animate-float-slow relative mx-auto inline-flex items-center justify-center">
            <div className="-rotate-6 rounded-2xl bg-white p-1.5 shadow-lg">
              <UserAvatar user={users.user_a} size="lg" />
            </div>
            <div className="-ml-4 rotate-6 rounded-2xl bg-white p-1.5 shadow-lg">
              <UserAvatar user={users.user_b} size="lg" />
            </div>
            <span className="accent-btn absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full shadow-md">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="space-y-1.5">
            {inviteTitle ? (
              <div className="accent-soft-badge mx-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold shadow-xs">
                💌 Te invitaron a “{inviteTitle}”
              </div>
            ) : (
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-55">
                Un espacio solo para dos
              </p>
            )}
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {inviteTitle || notebookTitle}
            </h1>
            <p className="mx-auto max-w-xs text-xs leading-relaxed opacity-65">
              Sus palabras, chistes internos, stickers con audio y recuerdos sincronizados en vivo.
            </p>
          </div>
        </div>

        {/* Tarjeta táctil elevada con profundidad suave */}
        <div className="card-surface rounded-[32px] p-6 shadow-xl">
          {hasActiveSession && biometricEnabled && !showPasswordForm ? (
            <div className="space-y-5 py-2 text-center">
              <div className="space-y-1">
                <p className="text-xs font-medium opacity-60">Hola de nuevo</p>
                <p className="truncate text-sm font-bold">{sessionEmail}</p>
              </div>

              <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
                <span
                  className="absolute inset-0 rounded-full opacity-20 animate-ping"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleBiometricUnlock()}
                  className="accent-btn relative flex h-24 w-24 items-center justify-center rounded-full shadow-xl transition active:scale-95 disabled:opacity-60"
                  aria-label="Entrar con huella o Face ID"
                >
                  <Fingerprint className="h-11 w-11" />
                </button>
              </div>

              <p className="text-xs font-semibold opacity-80">
                {busy ? 'Verificando tu huella...' : 'Toca para desbloquear con huella / Face ID'}
              </p>

              {error && (
                <div className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowPasswordForm(true)}
                className="text-xs font-semibold underline underline-offset-4 opacity-55 hover:opacity-100"
              >
                Usar correo y contraseña
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-5">
              {/* Switcher táctil tipo píldora */}
              <div className="subtle-surface grid grid-cols-2 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`rounded-full py-2.5 text-xs font-bold transition ${
                    mode === 'login' ? 'accent-btn shadow-xs' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`rounded-full py-2.5 text-xs font-bold transition ${
                    mode === 'signup' ? 'accent-btn shadow-xs' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  Crear cuenta
                </button>
              </div>

              {/* Inputs táctiles amplios (52px) con foco suave */}
              <div className="space-y-3">
                {!isPasswordRecovery && (
                  <div className="subtle-surface flex h-13 items-center gap-3 rounded-2xl px-4 focus-within:ring-2 focus-within:ring-amber-500/60">
                    <Mail className="h-4 w-4 shrink-0 opacity-50" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Tu correo electrónico"
                      className="h-full w-full bg-transparent text-sm font-medium outline-none placeholder:opacity-50"
                    />
                  </div>
                )}

                {mode !== 'reset' && (
                  <div className="subtle-surface flex h-13 items-center gap-3 rounded-2xl px-4 focus-within:ring-2 focus-within:ring-amber-500/60">
                    <Lock className="h-4 w-4 shrink-0 opacity-50" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        isPasswordRecovery
                          ? 'new-password'
                          : mode === 'login'
                            ? 'current-password'
                            : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isPasswordRecovery
                          ? 'Tu nueva contraseña (mín. 6 caracteres)'
                          : 'Contraseña (mín. 6 caracteres)'
                      }
                      className="h-full w-full bg-transparent text-sm font-medium outline-none placeholder:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="rounded-full p-1 opacity-55 hover:opacity-100"
                      aria-label={showPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                )}

                {!isPasswordRecovery && mode === 'login' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError(null);
                        setInfo(null);
                      }}
                      className="text-xs font-semibold opacity-65 underline underline-offset-4 hover:opacity-100"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}

                {!isPasswordRecovery && mode === 'reset' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setError(null);
                        setInfo(null);
                      }}
                      className="text-xs font-semibold opacity-65 underline underline-offset-4 hover:opacity-100"
                    >
                      Volver a iniciar sesión
                    </button>
                  </div>
                )}
              </div>

              {/* Toggle de huella / Face ID */}
              {biometricSupported && (
                <button
                  type="button"
                  onClick={() => setEnableBioOnSignIn((v) => !v)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-xs font-semibold transition ${
                    enableBioOnSignIn ? 'accent-soft-badge' : 'subtle-surface opacity-70'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Fingerprint className="h-4 w-4" />
                    Activar acceso rápido con huella
                  </span>
                  <span className="text-[11px] font-bold">
                    {enableBioOnSignIn ? 'Activo' : 'Off'}
                  </span>
                </button>
              )}

              {error && (
                <div className="rounded-2xl bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                  {error}
                </div>
              )}

              {info && (
                <div className="flex items-start gap-2 rounded-2xl bg-emerald-500/12 px-3.5 py-3 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{info}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="accent-btn inline-flex h-13 w-full items-center justify-center gap-2 rounded-full text-sm font-bold shadow-lg disabled:opacity-50"
              >
                {busy
                  ? 'Conectando...'
                  : isPasswordRecovery
                    ? 'Guardar nueva contraseña'
                    : mode === 'reset'
                      ? 'Enviar enlace de recuperación'
                      : mode === 'login'
                        ? 'Abrir nuestro diccionario'
                        : 'Crear mi cuenta'}
                <ArrowRight className="h-4 w-4" />
              </button>

              {hasActiveSession && biometricEnabled && (
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  className="block w-full text-center text-xs font-semibold underline underline-offset-4 opacity-60 hover:opacity-100"
                >
                  Volver a entrar con huella
                </button>
              )}
            </form>
          )}
        </div>
      </div>

      <p className="relative z-10 mt-6 text-center text-[11px] opacity-45">
        Sincronizado en tiempo real con Supabase · Privado para ustedes dos
      </p>
    </div>
  );
};
