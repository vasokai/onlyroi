import type { DashboardSource } from '../data/types';

export interface PictureAddresses {
  /** The made-up trader's photo. */
  photoUrl: string;
  firmLogoUrl?: (firm: string) => string | undefined;
}

const refused = () => Promise.reject(new Error('The dashboard picture holds no data'));

/** What the picture reads its images from. It holds no data, so nothing can be loaded or saved through it. */
export function pictureSource({ photoUrl, firmLogoUrl }: PictureAddresses): DashboardSource {
  return {
    backup: { exportFile: refused, restoreFile: refused },
    load: refused,
    subscribe: () => () => undefined,
    setCorrection: refused,
    clearCorrection: refused,
    syncFirm: refused,
    cancelSync: refused,
    deleteFirm: refused,
    saveProfile: refused,
    savePhoto: refused,
    avatarUrl: () => photoUrl,
    photoUrl: () => photoUrl,
    flagUrl: () => '',
    openFirm: () => undefined,
    firmLogoUrl: (firm) => firmLogoUrl?.(firm),
    certificate: { fonts: refused, profileUrl: () => null, site: '' },
  };
}
