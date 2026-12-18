import { SCORE_TIERS, type ScoreTier } from './score-tiers';

export interface ReturnScore {
  /** Payouts for every dollar of fees, in whole tenths and never rounded up: 2.68 is 26. */
  tenths: number;
  tier: ScoreTier;
  /** The tier above, or null at the top. */
  next: ScoreTier | null;
}

// The small nudge stops 2.3 × 10 = 22.999… from flooring a tenth short.
const toTenths = (multiple: number) => Math.max(0, Math.floor(multiple * 10 + 1e-9));

export function returnScore(multiple: number): ReturnScore {
  const tenths = toTenths(multiple);
  const index = SCORE_TIERS.findLastIndex((tier) => tenths >= tier.from);
  const tier = SCORE_TIERS[index] ?? SCORE_TIERS[0];
  if (!tier) throw new Error('SCORE_TIERS is empty');
  return { tenths, tier, next: SCORE_TIERS[index + 1] ?? null };
}
