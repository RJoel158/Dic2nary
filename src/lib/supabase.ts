import { Capacitor } from '@capacitor/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState, UserId } from '../types';

export const PUBLIC_APP_ORIGIN = 'https://dic2nary.vercel.app';

export function getPublicAppOrigin(): string {
  if (typeof window === 'undefined') return PUBLIC_APP_ORIGIN;
  const host = window.location.hostname;
  if (
    Capacitor.isNativePlatform() ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0'
  ) {
    return PUBLIC_APP_ORIGIN;
  }
  return window.location.origin;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const DEFAULT_SPACE_ID =
  (import.meta.env.VITE_SPACE_ID as string | undefined)?.trim() || 'nuestro-dic2nary';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export interface UserMembership {
  space_id: string;
  role: UserId;
}

export function generateSpaceCode(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `dic-${suffix}`;
}

export function buildInviteUrl(spaceId: string): string {
  return `${getPublicAppOrigin()}/?join=${encodeURIComponent(spaceId)}`;
}

export function extractJoinCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('://') || trimmed.includes('?join=')) {
      const url = new URL(trimmed.startsWith('http') ? trimmed : `https://example.com/${trimmed}`);
      const q = url.searchParams.get('join');
      if (q) return q.trim().toLowerCase();
    }
  } catch {
    // fallback to plain code
  }
  return trimmed.toLowerCase();
}

export async function getUserMembership(userId: string): Promise<UserMembership | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('dic2nary_memberships')
    .select('space_id, role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.warn('[Dic2nary] Error leyendo membresía:', error.message);
    return null;
  }
  return (data as UserMembership | null) ?? null;
}

export async function saveUserMembership(
  userId: string,
  spaceId: string,
  role: UserId
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('dic2nary_memberships').upsert({
    user_id: userId,
    space_id: spaceId,
    role,
  });
  if (error) {
    console.warn('[Dic2nary] Error guardando membresía:', error.message);
    return false;
  }
  return true;
}

export async function fetchSpaceSummary(
  spaceId: string
): Promise<{ exists: boolean; title?: string }> {
  if (!supabase) return { exists: false };
  const { data, error } = await supabase
    .from('dic2nary_spaces')
    .select('state')
    .eq('id', spaceId)
    .maybeSingle();

  if (error || !data) return { exists: false };
  const st = data.state as AppState | undefined;
  return { exists: true, title: st?.theme?.notebookTitle };
}

export async function fetchRemoteState(spaceId: string): Promise<AppState | null> {
  if (!supabase || !spaceId) return null;
  const { data, error } = await supabase
    .from('dic2nary_spaces')
    .select('state')
    .eq('id', spaceId)
    .maybeSingle();

  if (error) {
    console.warn('[Dic2nary] Error leyendo Supabase:', error.message);
    return null;
  }
  return (data?.state as AppState) ?? null;
}

export async function saveRemoteState(spaceId: string, state: AppState): Promise<void> {
  if (!supabase || !spaceId) return;
  const { error } = await supabase.from('dic2nary_spaces').upsert({
    id: spaceId,
    state,
    updated_at: state.updatedAt,
  });

  if (error) {
    console.warn('[Dic2nary] Error guardando en Supabase:', error.message);
  }
}

export function subscribeRemoteState(
  spaceId: string,
  onChange: (state: AppState) => void
): () => void {
  if (!supabase || !spaceId) return () => {};
  const channel = supabase
    .channel(`dic2nary:${spaceId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'dic2nary_spaces',
        filter: `id=eq.${spaceId}`,
      },
      (payload) => {
        const next = (payload.new as { state?: AppState } | null)?.state;
        if (next) onChange(next);
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export async function uploadMediaFile(
  file: Blob,
  folder: 'words' | 'stickers' | 'audio',
  ext: string,
  spaceId = DEFAULT_SPACE_ID
): Promise<string> {
  if (supabase) {
    const path = `${spaceId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('dic2nary-media').upload(path, file, {
      upsert: false,
      contentType: file.type || undefined,
    });
    if (!error) {
      const { data } = supabase.storage.from('dic2nary-media').getPublicUrl(path);
      return data.publicUrl;
    }
    console.warn('[Dic2nary] Fallback a base64 local:', error.message);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
