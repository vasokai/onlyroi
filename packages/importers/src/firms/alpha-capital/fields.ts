// A list row carries more than results, credentials among it; only what is listed here is kept.
export const ACCOUNT_LIST_FIELDS = [
  'id',
  'login_id',
  'platform',
  'stage',
  'progress',
  'plan_type',
  'account_size',
  'start_date',
  'balance',
] as const;

export const TRADE_FIELDS = [
  'position_id',
  'symbol',
  'side',
  'volume',
  'open_time_utc',
  'open_price',
  'close_time_utc',
  'close_price',
  'stop_loss',
  'take_profit',
  'net_profit',
] as const;

export const ORDER_FIELDS = [
  'payment_id',
  'purchase_date',
  'amount_value',
  'account_login_id',
  'account_size',
  'plan',
  'payment_status',
] as const;

export const PAYOUT_FIELDS = ['reference', 'login_id', 'requested_on', 'amount', 'status'] as const;

export const FINAL_PROGRESS: readonly string[] = ['Success', 'Failed', 'Time Expired'];
