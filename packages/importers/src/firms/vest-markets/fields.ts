// `payment_id` is on every account row and is deliberately absent here; `paid` stands in for it.
export const ACCOUNT_FIELDS = [
  'id',
  'root_account_id',
  'status',
  'origin',
  'plan_id',
  'plan_name',
  'initial_capital',
  'final_equity',
  'max_drawdown_limit',
  'stage',
  'steps_total',
  'created_at',
  'activated_at',
  'finalized_at',
] as const;

// `orders[]` carries `user_id`, so it is never picked.
export const POSITION_FIELDS = [
  'positionId',
  'symbol',
  'side',
  'quantity',
  'openDate',
  'openPrice',
  'closeDate',
  'closePrice',
  'pnl',
  'fee',
  'funding',
  'closeReason',
] as const;

// `target_account_id` is the user's primary account and is deliberately absent here.
export const PAYOUT_FIELDS = [
  'id',
  'account_id',
  'status',
  'requested_amount',
  'trader_amount',
  'profit_split_pct',
  'created_at',
  'executed_at',
] as const;

export const CATALOG_FIELDS = ['planId', 'plan.accountSize', 'price.amount', 'price.currency'] as const;

export const ACCOUNT_LISTS = { history: 'history', active: 'active' } as const;
export type AccountList = (typeof ACCOUNT_LISTS)[keyof typeof ACCOUNT_LISTS];
