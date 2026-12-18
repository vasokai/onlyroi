import { AVATAR_STYLES, AVATARS, type AvatarArt, type AvatarStyle } from '@onlyroi/core';

/** The pictures on offer, set by set, leaving out a set that has none yet. */
export const AVATAR_CHOICES: ReadonlyArray<{ style: AvatarStyle; avatars: readonly AvatarArt[] }> = AVATAR_STYLES.map(
  (style) => ({ style, avatars: AVATARS.filter((avatar) => avatar.style === style) }),
).filter((choice) => choice.avatars.length > 0);
