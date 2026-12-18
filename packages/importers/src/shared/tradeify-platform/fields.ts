export const ACCOUNT_LIST_FIELDS = ['login', 'status', 'label'] as const;

export const ACCOUNT_STATS_FIELDS = [
  'account.startDate',
  'account.passedAt',
  'account.breachedAt',
  'account.breachReason',
  'account.programDetails.fundingBalance',
  'statistics.startingBalance',
  'statistics.currentBalance',
] as const;

export const TRADE_FIELDS = [
  'ticket',
  'symbol',
  'side',
  'lots',
  'openTime',
  'openPrice',
  'closeTime',
  'closePrice',
  'sl',
  'tp',
  'pnl',
  'swap',
  'commissions',
] as const;

export const ORDER_FIELDS = ['orderId', 'createdAt', 'total', 'planName', 'account', 'status'] as const;

// `amount` is the gross profit withdrawn and `share` the trader's part of it (2120 of 2650 at 80%).
export const PAYOUT_FIELDS = ['uid', 'amount', 'share', 'status', 'createdAt', 'account.traderAccountLogin'] as const;

// Checked on the live site, 7 Dec 2026: the id is `_id` at the top level.
export const USER_ID_PATHS = ['_id', 'id', 'user._id', 'user.id', 'data._id', 'data.id'] as const;

export const FINAL_STATUSES: readonly string[] = ['UPGRADED', 'BREACHED'];
