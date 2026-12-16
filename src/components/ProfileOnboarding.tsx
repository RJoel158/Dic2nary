import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Sparkles } from 'lucide-react';
import { FONTS, PALETTES, PAPERS } from '../data/themes';
import { uploadMediaFile } from '../lib/supabase';
import type { PaletteId, TamagotchiPet, ThemeConfig, UserId, UserProfile } from '../types';
import { CharacterThemePicker } from './CharacterThemePicker';
import { TamagotchiPicker } from './TamagotchiPicker';
import { UserAvatar } from './UserAvatar';

interface ProfileOnboardingProps {
  users: Record<UserId, UserProfile>;
  initialUserId: UserId;
  theme: ThemeConfig;
  pet?: TamagotchiPet;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onSetPet: (pet?: TamagotchiPet) => void;
  onComplete: (chosenId: UserId, patch: Partial<UserProfile>) => void;
}

const MOOD_EMOJIS = ['☕', '✨', '🔥', '😴', '🤣', '🎧', '🌧️', '🍕', '🫶'];
const AVATAR_EMOJIS = ['🦊', '🐰', '🐻', '🐱', '🐸', '🦋', '🌙', '🍓'];

export const ProfileOnboarding: React.FC<ProfileOnboardingProps> = ({
  users,
  initialUserId,
  theme,
  pet,
  onUpdateTheme,
  onSetPet,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [chosenId, setChosenId] = useState<UserId>(initialUserId);
  const current = users[chosenId];

  const [name, setName] = useState(current.name);
  const [nickname, setNickname] = useState(current.nickname ?? '');
  const [bio, setBio] = useState(current.bio ?? '');
  const [favoriteThing, setFavoriteThing] = useState(current.favoriteThing ?? '');
  const [avatar, setAvatar] = useState(current.avatar);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(current.photoUrl);
  const [moodEmoji, setMoodEmoji] = useState(current.moodEmoji);
  const [moodText, setMoodText] = useState(current.moodText);
  const [uploading, setUploading] = useState(false);

  const handleSelectSlot = (uid: UserId) => {
    setChosenId(uid);
    const u = users[uid];
    setName(u.name);
    setNickname(u.nickname ?? '');
    setBio(u.bio ?? '');
    setFavoriteThing(u.favoriteThing ?? '');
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

  const handleFinish = () => {
    onComplete(chosenId, {
      name: name.trim() || current.name,
      nickname: nickname.trim() || undefined,
      bio: bio.trim() || undefined,
      favoriteThing: favoriteThing.trim() || undefined,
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
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-between px-6 py-9">
      {/* Barra de progreso 3 pasos */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="h-1 rounded-full transition-all duration-300"
              style={{
                backgroundColor:
                  s <= step
                    ? 'var(--accent)'
                    : 'color-mix(in srgb, var(--text-muted) 22%, transparent)',
              }}
            />
          ))}
        </div>
        <span className="block text-[11px] font-bold uppercase tracking-[0.18em] opacity-50">
          Paso 0{step} / 03 ·{' '}
          {step === 1 ? 'Tu perfil' : step === 2 ? 'Tu estética' : 'Tu Tamagotchi'}
        </span>
      </div>

      {/* PASO 1: PERFIL COMPLETO */}
      {step === 1 && (
        <div key="ob-1" className="animate-page-enter my-5 flex-1 space-y-5">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Personaliza tu perfil
            </h1>
            <p className="mt-1 text-xs opacity-65">
              Foto, nombre, apodo y una breve descripción para que el cuaderno se sienta suyo.
            </p>
          </div>

          {/* Selector de persona */}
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

          {/* Foto de perfil */}
          <div className="flex flex-col items-center gap-2.5">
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
            <span className="text-[11px] opacity-60">
              {uploading ? 'Subiendo foto...' : 'Toca para subir tu foto'}
            </span>
            {!photoUrl && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {AVATAR_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setAvatar(em)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-base transition ${
                      avatar === em ? 'accent-soft-badge ring-2 ring-amber-500' : 'subtle-surface'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Campos de perfil limpios */}
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="font-heading border-b ink-divider bg-transparent py-2 text-lg font-bold outline-none focus:border-amber-600"
              />
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Apodo (ej. Joeli)"
                className="border-b ink-divider bg-transparent py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>

            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Descripción corta sobre ti..."
              className="w-full border-b ink-divider bg-transparent py-2 text-sm outline-none focus:border-amber-600"
            />

            <input
              type="text"
              value={favoriteThing}
              onChange={(e) => setFavoriteThing(e.target.value)}
              placeholder="Dato útil (canción favorita, café, cumpleaños...)"
              className="w-full border-b ink-divider bg-transparent py-2 text-xs outline-none focus:border-amber-600"
            />

            <div className="space-y-2 pt-1">
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                {MOOD_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setMoodEmoji(em)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base transition ${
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
                placeholder="Tu mood de hoy..."
                className="w-full border-b ink-divider bg-transparent py-1.5 text-xs outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* PASO 2: ESTÉTICA Y TEMÁTICA DE PERSONAJE FAVORITO */}
      {step === 2 && (
        <div key="ob-2" className="animate-page-enter my-5 flex-1 space-y-6 overflow-y-auto">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Elige tu estética
            </h1>
            <p className="mt-1 text-xs opacity-65">
              Busca un personaje favorito para generar los colores automáticamente o elige una paleta clásica.
            </p>
          </div>

          {/* Buscador dinámico de personajes */}
          <section className="space-y-2">
            <h2 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
              <Sparkles className="h-3.5 w-3.5" /> Temática de personaje favorito
            </h2>
            <CharacterThemePicker
              current={theme.characterTheme}
              onSelect={(charTheme) => onUpdateTheme({ characterTheme: charTheme })}
            />
          </section>

          {/* Paletas clásicas */}
          <section className="space-y-2 border-t ink-divider pt-4">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-55">
              O paletas clásicas
            </h2>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {(Object.keys(PALETTES) as PaletteId[]).map((pid) => {
                const p = PALETTES[pid];
                const active = !theme.characterTheme && theme.palette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onUpdateTheme({ palette: pid, characterTheme: undefined })}
                    className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active ? 'accent-btn border-transparent' : 'subtle-surface border-transparent'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: p.preview[1] }}
                      className="h-3 w-3 rounded-full"
                    />
                    {p.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Papel + Fuente */}
          <section className="space-y-3 border-t ink-divider pt-4">
            <div className="flex flex-wrap gap-1.5">
              {PAPERS.map((paper) => (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onUpdateTheme({ paper: paper.id })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    theme.paper === paper.id ? 'accent-btn' : 'subtle-surface opacity-75'
                  }`}
                >
                  {paper.name}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdateTheme({ font: f.id })}
                  style={{ fontFamily: f.heading }}
                  className={`rounded-2xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    theme.font === f.id ? 'accent-btn' : 'subtle-surface opacity-80'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* PASO 3: TAMAGOTCHI PIXEL ART */}
      {step === 3 && (
        <div key="ob-3" className="animate-page-enter my-5 flex-1 space-y-5 overflow-y-auto">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Elige tu Tamagotchi
            </h1>
            <p className="mt-1 text-xs opacity-65">
              Caminará por la pantalla y aparecerá en tu widget de Android con los mensajes de tu bestie.
            </p>
          </div>
          <TamagotchiPicker current={pet} onSelect={onSetPet} />
        </div>
      )}

      {/* Navegación inferior del onboarding */}
      <div className="flex items-center justify-between gap-3 border-t ink-divider pt-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-xs font-semibold opacity-70 hover:opacity-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </button>
        ) : (
          <span />
        )}

        {step === 1 ? (
          <button
            type="button"
            disabled={uploading || !name.trim()}
            onClick={() => setStep(2)}
            className="accent-btn inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-md disabled:opacity-45"
          >
            Siguiente: Estética
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : step === 2 ? (
          <button
            type="button"
            onClick={() => setStep(3)}
            className="accent-btn inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-md"
          >
            Siguiente: Tamagotchi
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinish}
            className="accent-btn inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-md"
          >
            Abrir nuestro diccionario
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
