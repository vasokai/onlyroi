import type { PhotoSaveResult, Profile, ProfileEdit, ProfileSaveResult } from '@onlyroi/core';

/** Where the trader's own profile is read and saved. */
export interface ProfileClient {
  get(): Promise<Profile>;
  save(edit: ProfileEdit): Promise<ProfileSaveResult>;
  /** Puts a prepared photo in place of the current one, or takes it away when given `null`. */
  savePhoto(photo: Blob | null): Promise<PhotoSaveResult>;
}
