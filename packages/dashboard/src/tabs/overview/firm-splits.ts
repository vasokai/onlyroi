import type { FirmSummary } from '@onlyroi/core';
import { sortFirms } from './firm-sorts';

export interface FirmSplit {
  firm: string;
  fees: number;
  payouts: number;
  net: number;
  challenges: number;
  /** Fees and payouts as shares of the largest single amount, so every bar shares one scale. */
  feesShare: number;
  payoutsShare: number;
}

/** What each firm was paid and paid back, best net first; a firm with neither has nothing to draw. */
export function firmSplits(rows: readonly FirmSummary[]): FirmSplit[] {
  const moving = sortFirms(rows, 'best').filter((row) => row.overview.feesPaid > 0 || row.overview.payoutsReceived > 0);
  const largest = Math.max(0, ...moving.flatMap((row) => [row.overview.feesPaid, row.overview.payoutsReceived]));
  const share = (amount: number) => (largest > 0 ? amount / largest : 0);
  return moving.map(({ firm, overview }) => ({
    firm,
    fees: overview.feesPaid,
    payouts: overview.payoutsReceived,
    net: overview.net,
    challenges: overview.challengeCount,
    feesShare: share(overview.feesPaid),
    payoutsShare: share(overview.payoutsReceived),
  }));
}
