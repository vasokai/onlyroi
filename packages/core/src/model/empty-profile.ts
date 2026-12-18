import type { Profile } from './profile';
import type { Socials } from './socials';

// Kept apart from the schemas, so that showing a profile does not bring the validation library with it.
export const EMPTY_SOCIALS: Socials = { x: null, instagram: null, youtube: null, tradingview: null, discord: null };

export const EMPTY_PROFILE: Profile = {
  username: null,
  country: null,
  avatar: null,
  photo: null,
  style: null,
  methods: [],
  socials: EMPTY_SOCIALS,
};
