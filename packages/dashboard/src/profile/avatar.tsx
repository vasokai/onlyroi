import { cn } from '@onlyroi/ui';
import { useState } from 'react';
import { useSource } from '../data/source-context';

// `card` is the picture that heads a profile, as wide as its column.
const SIZES = {
  sm: 'size-12 rounded-full text-lg',
  md: 'size-14 rounded-full text-xl',
  card: 'aspect-square w-full rounded-full text-5xl',
} as const;
const SHAPE = 'relative flex-none overflow-hidden ring-2 ring-accent/50';

function PersonIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-1/2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" strokeLinecap="round" />
    </svg>
  );
}

interface AvatarFaceProps {
  /** A ready-made picture by name, or `null` for the initial. */
  avatar: string | null;
  /** An image address that takes the place of the picture: the user's own photo. */
  src?: string | null;
  username: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}

/** The round picture alone: the chosen artwork, or the initial of the username where there is none. */
export function AvatarFace({ avatar, src = null, username, size = 'md', className }: AvatarFaceProps) {
  const source = useSource();
  // A picture this version does not carry falls back to the initial instead of a broken image.
  const [failed, setFailed] = useState<string | null>(null);
  const address = src ?? (avatar ? source.avatarUrl(avatar) : null);
  if (address && failed !== address) {
    return (
      <img
        src={address}
        alt=""
        onError={() => setFailed(address)}
        className={cn(SHAPE, SIZES[size], 'object-cover', className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        SHAPE,
        SIZES[size],
        'grid place-items-center bg-linear-to-b from-[#12301f] to-[#0a1710] font-semibold text-accent',
        className,
      )}
    >
      {username ? username.slice(0, 1).toUpperCase() : <PersonIcon />}
    </span>
  );
}
