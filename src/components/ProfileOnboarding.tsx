import React, { useState } from 'react';
import { ArrowRight, Camera } from 'lucide-react';
import { uploadMediaFile } from '../lib/supabase';
import type { UserId, UserProfile } from '../types';
import { UserAvatar } from './UserAvatar';

interface ProfileOnboardingProps {
  users: Record<UserId, UserProfile>;
  initialUserId: UserId;
  onComplete: (chosenId: UserId, patch: Partial<UserProfile>) => void;
}

const MOOD_EMOJIS = ['☕', '✨', '🔥', '😴', '🤣', '🎧', '🌧️', '🍕', '🫶'];
const AVATAR_EMOJIS = ['🦊', '🐰', '🐻', '🐱', '🐸', '🦋', '🌙', '🍓'];

export const ProfileOnboarding: React.FC<ProfileOnboardingProps> = ({
  users,
  initialUserId,
  onComplete,
}) => {
  const [chosenId, setChosenId] = useState<UserId>(initialUserId);
  const current = users[chosenId];

  const [name, setName] = useState(current.name);
  const [avatar, setAvatar] = useState(current.avatar);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(current.photoUrl);
  const [moodEmoji, setMoodEmoji] = useState(current.moodEmoji);
  const [moodText, setMoodText] = useState(current.moodText);
  const [uploading, setUploading] = useState(false);

  const handleSelectSlot = (uid: UserId) => {
    setChosenId(uid);
    const u = users[uid];
    setName(u.name);
    setAvatar(u.avatar);
    setPhotoUrl(u.photoUrl);
    setMoodEmoji(u.moodEmoji);
    setMoodText(u.moodText);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const url = await uploadMediaFile(file, 'words', ext);
      setPhotoUrl(url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(chosenId, {
      name: name.trim() || current.name,
      avatar,
      photoUrl,
      moodEmoji,
      moodText: moodText.trim() || 'Listo para escribir',
    });
  };

  const previewUser: UserProfile = {
    ...current,
    name: name || current.name,
    avatar,
    photoUrl,
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-page-enter mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-6 py-10"
    >
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-50">
          Paso 01 · Tu perfil
        </span>
        <h1 className="font-heading text-4xl font-bold tracking-tight leading-tight">
          Hazlo tuyo antes de entrar
        </h1>
        <p className="text-sm opacity-65">
          Elige tu espacio, sube tu foto y dinos tu mood de hoy.
        </p>
      </div>

      <div className="my-6 space-y-6">
        {/* Selector de cuál de los 2 perfiles eres */}
        <div className="subtle-surface grid grid-cols-2 rounded-full p-1">
          {(['user_a', 'user_b'] as UserId[]).map((uid, idx) => {
            const u = users[uid];
            const active = chosenId === uid;
            return (
              <button
                key={uid}
                type="button"
                onClick={() => handleSelectSlot(uid)}
                className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold transition ${
                  active ? 'accent-btn shadow-xs' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <span>{u.avatar}</span>
                <span className="truncate">{u.name || `Persona ${idx + 1}`}</span>
              </button>
            );
          })}
        </div>

        {/* Foto de perfil grande con cámara */}
        <div className="flex flex-col items-center gap-3">
          <label className="relative cursor-pointer" title="Subir tu foto de perfil">
            <UserAvatar
              user={previewUser}
              size="xl"
              className="border-4 border-white shadow-lg"
            />
            <span className="accent-btn absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full shadow-md">
              <Camera className="h-4 w-4" />
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handlePhotoUpload(e)}
              className="hidden"
            />
          </label>
          <span className="text-xs opacity-60">
            {uploading
              ? 'Subiendo foto...'
              : photoUrl
                ? 'Toca tu foto para cambiarla'
                : 'Toca para subir tu foto (o elige un emoji abajo)'}
          </span>

          {!photoUrl && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {AVATAR_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-lg transition ${
                    avatar === em ? 'accent-soft-badge ring-2 ring-amber-500' : 'subtle-surface'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nombre */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-50">
            Tu nombre o apodo
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="¿Cómo te llamas aquí?"
            className="font-heading w-full border-b ink-divider bg-transparent py-2 text-2xl font-bold outline-none focus:border-amber-600"
          />
        </div>

        {/* Mood de hoy */}
        <div className="space-y-2.5">
          <label className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-50">
            Tu mood de hoy
          </label>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {MOOD_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setMoodEmoji(em)}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg transition ${
                  moodEmoji === em ? 'accent-soft-badge ring-2 ring-amber-500' : 'subtle-surface'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={moodText}
            onChange={(e) => setMoodText(e.target.value)}
            placeholder="Ej. Modo cafecito y chisme..."
            className="w-full border-b ink-divider bg-transparent py-2 text-sm outline-none focus:border-amber-600"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={uploading}
        className="accent-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold shadow-md disabled:opacity-50"
      >
        Entrar a nuestro diccionario
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
};
