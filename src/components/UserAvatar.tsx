import React from 'react';
import type { UserProfile } from '../types';

interface UserAvatarProps {
  user: UserProfile;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-7 w-7 text-sm',
  md: 'h-10 w-10 text-xl',
  lg: 'h-14 w-14 text-2xl',
  xl: 'h-24 w-24 text-5xl',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({ user, size = 'md', className = '' }) => {
  if (user.photoUrl) {
    return (
      <img
        src={user.photoUrl}
        alt={user.name}
        className={`shrink-0 rounded-full object-cover shadow-xs ${SIZE_MAP[size]} ${className}`}
      />
    );
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-black/6 leading-none ${SIZE_MAP[size]} ${className}`}
      aria-label={user.name}
    >
      {user.avatar}
    </span>
  );
};
