import type { MonthRow } from '@onlyroi/core';

/** No fee, no payout and no challenge: only money counts, so a month of trading alone is quiet. */
export const isQuietMonth = (row: MonthRow | null) =>
  !row || (row.fees === 0 && row.payouts === 0 && row.challengeCount === 0);
