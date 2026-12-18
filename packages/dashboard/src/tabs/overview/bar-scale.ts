import type { MonthRow } from '@onlyroi/core';

export interface BarScale {
  /** The largest month of payouts in the year, which fills the space above the line. */
  payouts: number;
  /** The largest month of fees, which fills the space below it. */
  fees: number;
}

export function barScale(months: readonly (MonthRow | null)[]): BarScale {
  const of = (pick: (row: MonthRow) => number) => Math.max(0, ...months.map((row) => (row ? pick(row) : 0)));
  return { payouts: of((row) => row.payouts), fees: of((row) => row.fees) };
}
