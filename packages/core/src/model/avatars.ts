/** The sets the profile pictures come in, in the order they are offered. */
export const AVATAR_STYLES = ['starter'] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export interface AvatarArt {
  /** Its file name, and what a profile stores. Never changed once released. */
  id: string;
  style: AvatarStyle;
  /** Said aloud in place of the picture. */
  name: string;
}

/** Every picture a user can choose. The files are in `packages/ui/assets/avatars`; see the README there. */
export const AVATARS: readonly AvatarArt[] = [
  { id: 'starter-rise', style: 'starter', name: 'Rising line' },
  { id: 'starter-bars', style: 'starter', name: 'Bars' },
  { id: 'starter-orbit', style: 'starter', name: 'Orbit' },
  { id: 'starter-peak', style: 'starter', name: 'Peak' },
  { id: 'starter-wave', style: 'starter', name: 'Wave' },
  { id: 'starter-slash', style: 'starter', name: 'Slashed ring' },
];

const IDS: ReadonlySet<string> = new Set(AVATARS.map((avatar) => avatar.id));

export const isAvatarId = (value: string) => IDS.has(value);
