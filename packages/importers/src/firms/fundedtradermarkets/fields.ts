export const ACCOUNT_FIELDS = [
  'id',
  'accountNr',
  'status',
  'accountType',
  'createdAt',
  'passedAt',
  'breachedAt',
  'order',
  'program.label',
  'program.startingBalance',
  'metrics.currentBalance',
] as const;

// Every purchase also carries the buyer's name, billing address and a payment transaction id; none is listed.
export const PURCHASE_FIELDS = [
  'id',
  'orderNumber',
  'status',
  'purchaseType',
  'programName',
  'programType',
  'accountSize',
  'totalPrice',
  'currency',
  'createdAt',
] as const;

// From the site's own schema; `destination` (a wallet or email) stays out.
export const PAYOUT_FIELDS = ['amount', 'share', 'method', 'status', 'submittedAt'] as const;

export const TRADE_FIELDS = [
  'id',
  'accountNr',
  'symbol',
  'side',
  'lots',
  'openPrice',
  'closePrice',
  'openTime',
  'closeTime',
  'pnl',
  'commission',
  'sl',
  'tp',
] as const;
