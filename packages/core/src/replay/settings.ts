export interface ReplaySettings {
  capital: number;
  riskMultiplier: number;
  compound: boolean;
  mergeWindowMinutes: number;
}

export const DEFAULT_REPLAY_SETTINGS: ReplaySettings = {
  capital: 10_000,
  riskMultiplier: 1,
  compound: false,
  mergeWindowMinutes: 15,
};

// Used when a trade's account is unknown, so its result still has a base to be a percentage of.
export const FALLBACK_ACCOUNT_SIZE = 10_000;
