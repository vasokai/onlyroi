import { describe, expect, it } from 'vitest';
import { COUNTRY_CODES } from './countries';
import { profileEditSchema, usernameSchema } from './profile';

describe('profile', () => {
  it('keeps usernames lower case and within the allowed letters', () => {
    expect(usernameSchema.parse('  Sample_FX ')).toBe('sample_fx');
    for (const bad of ['ab', 'a'.repeat(21), 'has space', 'dash-ed', 'emoji🙂', 'Admin', 'onlyroi']) {
      expect(usernameSchema.safeParse(bad).success, bad).toBe(false);
    }
  });

  it('takes only real country codes', () => {
    expect(profileEditSchema.safeParse({ username: 'sample', country: 'BG', avatar: null }).success).toBe(true);
    expect(profileEditSchema.safeParse({ username: 'sample', country: 'XX', avatar: null }).success).toBe(false);
  });

  it('takes only pictures from the list', () => {
    const edit = { username: 'sample', country: null };
    expect(profileEditSchema.safeParse({ ...edit, avatar: 'starter-rise' }).success).toBe(true);
    expect(profileEditSchema.safeParse({ ...edit, avatar: 'https://example.com/me.png' }).success).toBe(false);
  });

  it('lists each country code once', () => {
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });
});
