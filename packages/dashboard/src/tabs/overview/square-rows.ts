/** Rows of squares above the line for the year's largest payouts, and below it for the largest fees. */
export const PAYOUT_ROWS = 12;
export const FEE_ROWS = 5;

/** Whole rows only, so no square is cut in half; any amount above nothing keeps one row. */
export function squareRows(amount: number, largest: number, rows: number): number {
  if (amount <= 0 || largest <= 0) return 0;
  return Math.max(1, Math.round((amount / largest) * rows));
}
