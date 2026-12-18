export const PHASES = ['phase1', 'phase2', 'phase3', 'funded'] as const;
export type Phase = (typeof PHASES)[number];

export const ACCOUNT_STATUSES = ['active', 'passed', 'failed'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const PAYOUT_STATUSES = ['approved', 'processing', 'rejected'] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

export const FEE_SOURCES = ['firm', 'user', 'estimate', 'unknown'] as const;
export type FeeSource = (typeof FEE_SOURCES)[number];

export const SIDES = ['buy', 'sell'] as const;
export type Side = (typeof SIDES)[number];
