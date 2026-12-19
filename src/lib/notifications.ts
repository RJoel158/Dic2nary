import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const ANDROID_CHANNEL_ID = 'dic2nary_alerts_v1';
const ANDROID_CUSTOM_SOUND = 'dic2nary_chime.wav';
const WEB_CUSTOM_SOUND_URL = '/sounds/dic2nary-chime.wav';

let channelReady = false;

async function ensureAndroidChannel(): Promise<void> {
  if (!Capacitor.isNativePlatform() || channelReady) return;
  try {
    await LocalNotifications.createChannel({
      id: ANDROID_CHANNEL_ID,
      name: 'Mensajes y Mascota',
      description: 'Avisos de Dic2nary con sonido personalizado',
      importance: 4,
      visibility: 1,
      sound: ANDROID_CUSTOM_SOUND,
      vibration: true,
    });
    channelReady = true;
  } catch {
    // Ignorar en plataformas que no usan canales (ej. iOS)
  }
}

export function playCustomChime(): void {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
  try {
    const audio = new Audio(WEB_CUSTOM_SOUND_URL);
    audio.volume = 0.85;
    void audio.play().catch(() => {
      // El navegador puede requerir interacción previa del usuario
    });
  } catch {
    // Fallback silencioso
  }
}

export function isNotificationSupported(): boolean {
  if (Capacitor.isNativePlatform()) return true;
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (Capacitor.isNativePlatform()) return 'default';
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureAndroidChannel();
      const status = await LocalNotifications.requestPermissions();
      return status.display === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.requestPermission();
}

export async function showMascotNotification(
  title: string,
  body: string,
  icon?: string
): Promise<void> {
  // 1. Android / iOS nativo vía Capacitor LocalNotifications (canal con sonido personalizado + vibración)
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureAndroidChannel();
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') return;
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor(Date.now() % 2147483640),
            title,
            body,
            channelId: ANDROID_CHANNEL_ID,
            sound: ANDROID_CUSTOM_SOUND,
            schedule: { at: new Date(Date.now() + 250) },
          },
        ],
      });
      return;
    } catch {
      // fallback silencioso
    }
  }

  // 2. Web / PWA: reproducir sonido propio + mostrar notificación del sistema
  playCustomChime();

  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: icon || '/icon-192.png',
          badge: '/icon-192.png',
          tag: 'dic2nary-mascot-msg',
          silent: false,
        });
        return;
      }
    }
    new Notification(title, {
      body,
      icon: icon || '/icon-192.png',
    });
  } catch {
    // Fallback silencioso
  }
}

export async function sendTestNotification(petName?: string): Promise<void> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') {
    playCustomChime();
    return;
  }
  await showMascotNotification(
    petName ? `${petName} · Dic2nary` : 'Dic2nary',
    '¡Así suena tu notificación personalizada! ✨'
  );
}

export function setPwaBadge(count: number): void {
  const nav = navigator as Navigator & {
    setAppBadge?: (n: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  try {
    if (count > 0 && typeof nav.setAppBadge === 'function') {
      void nav.setAppBadge(count);
    } else if (count === 0 && typeof nav.clearAppBadge === 'function') {
      void nav.clearAppBadge();
    }
  } catch {
    // Ignorar en navegadores sin Badging API
  }
}
