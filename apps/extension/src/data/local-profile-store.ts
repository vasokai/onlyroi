import {
  EMPTY_PROFILE,
  PHOTO_MAX_BYTES,
  PHOTO_TYPE,
  profileEditSchema,
  profileSchema,
  type Profile,
} from '@onlyroi/core';
import type { ProfileClient } from '@onlyroi/store';
import { browser } from 'wxt/browser';

const PROFILE = 'profile';
const PHOTO = 'profile.photo';

async function read(): Promise<Profile> {
  const saved = profileSchema.safeParse((await browser.storage.local.get(PROFILE))[PROFILE]);
  return saved.success ? saved.data : EMPTY_PROFILE;
}

const write = (profile: Profile) => browser.storage.local.set({ [PROFILE]: profile });

async function keyOf(bytes: ArrayBuffer): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

const asDataUrl = (photo: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('unreadable'));
    reader.readAsDataURL(photo);
  });

/** The photo as an address the page can show, for the key the profile holds; `undefined` when there is none. */
export async function localPhoto(): Promise<{ key: string; url: string } | undefined> {
  return (await browser.storage.local.get(PHOTO))[PHOTO] as { key: string; url: string } | undefined;
}

/** The trader's own profile, kept in this browser. No name can be taken: there is nobody else here. */
export const localProfileStore: ProfileClient = {
  get: read,
  async save(edit) {
    const parsed = profileEditSchema.safeParse(edit);
    if (!parsed.success) return { ok: false, error: 'invalid' };
    const profile = { ...(await read()), ...parsed.data };
    await write(profile);
    return { ok: true, profile };
  },
  async savePhoto(photo) {
    const current = await read();
    if (current.username === null) return { ok: false, error: 'no_profile' };
    if (photo === null) {
      await browser.storage.local.remove(PHOTO);
    } else {
      if (photo.type !== PHOTO_TYPE || photo.size > PHOTO_MAX_BYTES) return { ok: false, error: 'refused' };
      const key = await keyOf(await photo.arrayBuffer());
      await browser.storage.local.set({ [PHOTO]: { key, url: await asDataUrl(photo) } });
      current.photo = key;
    }
    const profile = { ...current, photo: photo === null ? null : current.photo };
    await write(profile);
    return { ok: true, profile };
  },
};
