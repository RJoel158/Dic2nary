import { Capacitor, registerPlugin } from '@capacitor/core';

interface NativeBiometricPluginInterface {
  isAvailable(): Promise<{ available: boolean }>;
  authenticate(options?: { title?: string; subtitle?: string }): Promise<{ verified: boolean }>;
}

const NativeBiometric = registerPlugin<NativeBiometricPluginInterface>('NativeBiometric');

const BIO_CRED_KEY = 'dic2nary_bio_native_v1';

/**
 * Biometría 100% nativa en Android (BiometricPrompt: huella / desbloqueo facial / PIN del teléfono),
 * sin crear llaves de acceso (Passkeys) de Google Password Manager en el navegador.
 */
export async function isBiometricSupported(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const res = await NativeBiometric.isAvailable();
    return Boolean(res?.available);
  } catch {
    return false;
  }
}

export function isBiometricEnabled(): boolean {
  if (!Capacitor.isNativePlatform()) return false;
  return localStorage.getItem(BIO_CRED_KEY) === '1';
}

export function disableBiometric(): void {
  localStorage.removeItem(BIO_CRED_KEY);
}

export async function registerBiometricPasskey(_userId: string, _email: string): Promise<boolean> {
  if (!(await isBiometricSupported())) return false;
  try {
    const res = await NativeBiometric.authenticate({
      title: 'Activar bloqueo biométrico',
      subtitle: 'Confirma con tu huella o rostro en este teléfono',
    });
    if (res?.verified) {
      localStorage.setItem(BIO_CRED_KEY, '1');
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function verifyBiometricPasskey(): Promise<boolean> {
  if (!isBiometricEnabled() || !(await isBiometricSupported())) return false;
  try {
    const res = await NativeBiometric.authenticate({
      title: 'Dic2nary',
      subtitle: 'Usa tu huella o rostro para entrar',
    });
    return Boolean(res?.verified);
  } catch {
    return false;
  }
}
