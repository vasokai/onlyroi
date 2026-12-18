import type { MonthRow } from '@onlyroi/core';

export interface MonthHighlights {
  /** The month with the largest gain, by its place in the year; null when no month gained. */
  best: number | null;
  /** The month with the largest loss; null when no month lost. */
  hardest: number | null;
  paidMonths: number;
}

export function monthHighlights(months: readonly (MonthRow | null)[]): MonthHighlights {
  let best: number | null = null;
  let hardest: number | null = null;
  months.forEach((row, index) => {
    if (!row) return;
    if (row.net > 0 && (best === null || row.net > (months[best]?.net ?? 0))) best = index;
    if (row.net < 0 && (hardest === null || row.net < (months[hardest]?.net ?? 0))) hardest = index;
  });
  return { best, hardest, paidMonths: months.filter((row) => (row?.payouts ?? 0) > 0).length };
}
