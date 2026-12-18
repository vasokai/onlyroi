import type { SessionStrategy } from './session';

export interface Pace {
  minIntervalMs: number;
  concurrency: number;
  /** How many times one request may be tried. 1 for a firm that must not be asked twice. Default 4. */
  maxAttempts?: number;
}

export const FIRM_CATEGORIES = ['cfd', 'futures', 'perps'] as const;
export type FirmCategory = (typeof FIRM_CATEGORIES)[number];

export const PHASE_LINKS = ['reported', 'matched', 'none'] as const;
/** Who ties a challenge's accounts together: the firm says, we match them by size and dates, or nobody does. */
export type PhaseLinks = (typeof PHASE_LINKS)[number];

export const FIRM_STAGES = ['verified', 'beta'] as const;
/** `verified`: a real account synced through the built extension and matched by hand. `beta`: anything less. */
export type FirmStage = (typeof FIRM_STAGES)[number];

export interface FirmMeta {
  slug: string;
  name: string;
  /** What the firm's accounts trade, for the markets this importer actually reads. */
  categories: readonly FirmCategory[];
  stage: FirmStage;
  phaseLinks: PhaseLinks;
  importerVersion: number;
  dashboardUrl: string;
  /** Match patterns for the pages the importer runs on; also the sites the extension asks to read. */
  matches: readonly string[];
  session: SessionStrategy;
  pace: Pace;
}
