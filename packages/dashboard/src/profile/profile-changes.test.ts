import { EMPTY_PROFILE, type Profile } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { changeCount, type ProfileDraft } from './profile-changes';
import { draftsOf } from './socials/socials-field';

const profile: Profile = {
  ...EMPTY_PROFILE,
  username: 'samplefx',
  methods: ['ict', 'price-action'],
  socials: { ...EMPTY_PROFILE.socials, x: 'sample_fx', discord: 'onlyroi' },
};
const unchanged: ProfileDraft = {
  username: 'samplefx',
  country: profile.country,
  style: profile.style,
  methods: [...profile.methods].reverse(),
  socials: draftsOf(profile.socials),
  pictureChanged: false,
};

describe('changeCount', () => {
  it('sees nothing when only the order of methods or surrounding spaces differ', () => {
    expect(changeCount(profile, { ...unchanged, username: ' samplefx ' })).toBe(0);
  });

  it('counts each changed field once, and each social network on its own', () => {
    const draft = {
      ...unchanged,
      username: 'sample_two',
      pictureChanged: true,
      socials: { ...unchanged.socials, x: '', tradingview: 'samplefx' },
    };
    expect(changeCount(profile, draft)).toBe(4);
  });
});
