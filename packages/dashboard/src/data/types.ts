import type { CertificateFonts } from '@onlyroi/certificate';
import type {
  Correction,
  CorrectionField,
  CountryCode,
  Dataset,
  Profile,
  ProfileEdit,
  ProfileSaveResult,
  PhotoSaveResult,
} from '@onlyroi/core';

export const FIRM_SYNC_STATES = [
  'never',
  'success',
  'needs-login',
  'importer-broken',
  'failed',
  'other-login',
] as const;
export type FirmSyncState = (typeof FIRM_SYNC_STATES)[number];

/** The markets a firm trades in, which is how a long list of firms is divided up. */
export const FIRM_CATEGORIES = ['cfd', 'futures', 'perps'] as const;
export type FirmCategory = (typeof FIRM_CATEGORIES)[number];

/** Who ties a challenge's accounts together: the firm says, they are matched by size and dates, or nobody does. */
export const PHASE_LINKS = ['reported', 'matched', 'none'] as const;
export type PhaseLinks = (typeof PHASE_LINKS)[number];

export interface FirmStatus {
  slug: string;
  name: string;
  dashboardUrl: string;
  /** The firm's logo, where the host carries one. */
  logoUrl?: string;
  syncState: FirmSyncState;
  lastSyncedAt: string | null;
  categories: readonly FirmCategory[];
  phaseLinks: PhaseLinks;
  /** A sync of this firm is under way right now. */
  syncing: boolean;
}

export interface DashboardData {
  dataset: Dataset;
  /** The trader's own name, picture and style, as their certificates show them. */
  profile: Profile;
  firms: FirmStatus[];
  /** Firms whose stored records could not be read with this version; shown as "being fixed". */
  brokenFirms: string[];
}

export type RestoreResult = { ok: true; records: number; firms: number } | { ok: false; error: 'not-a-backup' };

/** How the data, which is the browser's own, is taken out and put back. */
export interface BackupHost {
  /** Saves one file holding everything the browser has. */
  exportFile(): Promise<void>;
  /** Lays a chosen file over what is here. */
  restoreFile(file: File): Promise<RestoreResult>;
}

/** Where the dashboard gets its data: the extension reads the browser's own store. */
export interface DashboardSource {
  backup: BackupHost;
  load(): Promise<DashboardData>;
  subscribe(onChange: () => void): () => void;
  /** Puts the user's own value on one field of one record. */
  setCorrection(correction: Correction): Promise<void>;
  /** Goes back to what the firm reported. */
  clearCorrection(entityId: string, field: CorrectionField): Promise<void>;
  /** Reads the firm again, from wherever its dashboard is open or in a tab of its own. */
  syncFirm(firm: string): Promise<void>;
  /** Stops a sync that is under way. Nothing it has read is saved. */
  cancelSync(firm: string): Promise<void>;
  deleteFirm(firm: string): Promise<void>;
  saveProfile(edit: ProfileEdit): Promise<ProfileSaveResult>;
  /** A prepared photo in place of the current one, or `null` to take it away. */
  savePhoto(photo: Blob | null): Promise<PhotoSaveResult>;
  /** Where the host keeps a ready-made profile picture, by its name. */
  avatarUrl(id: string): string;
  /** Where the user's own photo is read from, by its key. */
  photoUrl(key: string): string;
  /** Where the host keeps the round flag of a country, by its two-letter code. */
  flagUrl(code: CountryCode): string;
  openFirm(firm: string): void;
  /** Where the host keeps a firm's logo, if it has one. */
  firmLogoUrl(firm: string): string | undefined;
  /** What a certificate needs from the host. */
  certificate: CertificateHost;
}

export interface CertificateHost {
  /** The fonts the certificate is set in, each as a data URL: the picture carries them with it. */
  fonts(): Promise<CertificateFonts>;
  /** Where the certificate's code leads, or `null` to draw none. */
  profileUrl(username: string): string | null;
  /** The site's name as it is written on the certificate. */
  site: string;
}
