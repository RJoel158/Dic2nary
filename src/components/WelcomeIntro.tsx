import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { UserId, UserProfile } from '../types';
import { UserAvatar } from './UserAvatar';

interface WelcomeIntroProps {
  notebookTitle: string;
  users: Record<UserId, UserProfile>;
  activeUser: UserProfile;
  onFinish: () => void;
}

export const WelcomeIntro: React.FC<WelcomeIntroProps> = ({
  notebookTitle,
  users,
  activeUser,
  onFinish,
}) => {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setLeaving(true), 1650);
    const doneTimer = window.setTimeout(() => onFinish(), 2100);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
      style={{ backgroundColor: 'var(--bg-page)' }}
    >
      {/* Animación de encuentro de las dos fotos de perfil */}
      <div className="relative flex items-center justify-center">
        <div
          className="intro-glow absolute h-36 w-36 rounded-full blur-2xl"
          style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 26%, transparent)' }}
        />

        <div className="relative flex items-center justify-center">
          <div className="intro-avatar-left">
            <UserAvatar
              user={users.user_a}
              size="xl"
              className="border-4 border-white shadow-xl"
            />
          </div>
          <div className="intro-avatar-right -ml-5">
            <UserAvatar
              user={users.user_b}
              size="xl"
              className="border-4 border-white shadow-xl"
            />
          </div>

          <span
            className="intro-sparkle accent-btn absolute -top-2 flex h-8 w-8 items-center justify-center rounded-full shadow-lg"
          >
            <Sparkles className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="intro-text mt-8 text-center">
        <h1 className="font-heading text-4xl font-bold tracking-tight">{notebookTitle}</h1>
        <p className="mt-1.5 text-sm opacity-70">
          Hola de nuevo, <strong>{activeUser.name}</strong> ✨
        </p>
      </div>
    </div>
  );
};
