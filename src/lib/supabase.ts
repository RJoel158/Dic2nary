import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppState } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const SPACE_ID =
  (import.meta.env.VITE_SPACE_ID as string | undefined)?.trim() || 'nuestro-dic2nary';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

export async function fetchRemoteState(): Promise<AppState | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('dic2nary_spaces')
    .select('state')
    .eq('id', SPACE_ID)
    .maybeSingle();

  if (error) {
    console.warn('[Dic2nary] Error leyendo Supabase:', error.message);
    return null;
  }
  return (data?.state as AppState) ?? null;
}

export async function saveRemoteState(state: AppState): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('dic2nary_spaces').upsert({
    id: SPACE_ID,
    state,
    updated_at: state.updatedAt,
  });

  if (error) {
    console.warn('[Dic2nary] Error guardando en Supabase:', error.message);
  }
}

export function subscribeRemoteState(onChange: (state: AppState) => void): () => void {
  if (!supabase) return () => {};
  const channel = supabase
    .channel(`dic2nary:${SPACE_ID}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'dic2nary_spaces',
        filter: `id=eq.${SPACE_ID}`,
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
  ext: string
): Promise<string> {
  // Si Supabase está configurado, subimos al bucket 'dic2nary-media'
  if (supabase) {
    const path = `${SPACE_ID}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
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

  // Fallback local (DataURL) para funcionar 100% offline / modo demo
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
