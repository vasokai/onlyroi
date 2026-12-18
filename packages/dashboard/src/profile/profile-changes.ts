import { SOCIAL_NETWORKS, type Profile, type TradingMethod } from '@onlyroi/core';
import { draftsOf, type SocialDrafts } from './socials/socials-field';

export interface ProfileDraft {
  username: string;
  country: Profile['country'];
  style: Profile['style'];
  methods: readonly TradingMethod[];
  socials: SocialDrafts;
  /** A different ready-made picture, or a photo added, replaced or taken away. */
  pictureChanged: boolean;
}

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

/** How many fields differ from the saved profile; every social network counts on its own. */
export function changeCount(profile: Profile, draft: ProfileDraft): number {
  const saved = draftsOf(profile.socials);
  const fields = [
    (profile.username ?? '') !== draft.username.trim(),
    profile.country !== draft.country,
    profile.style !== draft.style,
    !sameSet(profile.methods, draft.methods),
    draft.pictureChanged,
    ...SOCIAL_NETWORKS.map((network) => saved[network] !== draft.socials[network].trim()),
  ];
  return fields.filter(Boolean).length;
}
