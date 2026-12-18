/** What the score is worked out from: payouts received and the challenge fees paid for them. */
export interface ScoreResult {
  payouts: number;
  fees: number;
}

export const multipleOf = ({ payouts, fees }: ScoreResult) => payouts / fees;

/** The payouts still needed to reach a score, in dollars rounded up to the cent; 0 once reached. */
export function payoutsNeeded({ payouts, fees }: ScoreResult, tenths: number): number {
  const target = Math.ceil(((tenths * fees) / 10) * 100 - 1e-6) / 100;
  return Math.max(0, Math.round((target - payouts) * 100) / 100);
}
