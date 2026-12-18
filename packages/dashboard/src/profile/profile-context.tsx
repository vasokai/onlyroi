import { EMPTY_PROFILE, type Profile } from '@onlyroi/core';
import { createContext, useContext, type ReactNode } from 'react';

const ProfileContext = createContext<Profile>(EMPTY_PROFILE);

export function ProfileProvider({ profile, children }: { profile: Profile; children: ReactNode }) {
  return <ProfileContext value={profile}>{children}</ProfileContext>;
}

export const useProfile = () => useContext(ProfileContext);
