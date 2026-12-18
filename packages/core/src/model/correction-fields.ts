/** What a user may put their own figure on. Everything else stays exactly as the firm reported it. */
export const CORRECTION_FIELDS = [
  'challenge.fee',
  'challenge.program',
  'challenge.note',
  'account.note',
  'payout.listedAmount',
  'payout.traderShare',
  'payout.note',
] as const;

export type CorrectionField = (typeof CORRECTION_FIELDS)[number];
