export const ACCOUNT_FIELDS = [
  'account_id',
  'account_type_name',
  'account_subtype_name',
  'start_datetime',
  'end_datetime',
  'close_datetime',
  'initial_deposit',
  'balance',
  'state',
  'fail_reasons',
  'created_at',
] as const;

export const TRADE_FIELDS = [
  'trade_id',
  'open_datetime',
  'volume',
  'symbol',
  'open_price',
  'stop_loss',
  'take_profit',
  'close_datetime',
  'close_price',
  'swap',
  'commission',
  'profit',
  'type',
] as const;

export const ORDER_FIELDS = [
  'order_number',
  'payment_datetime',
  'state',
  'price',
  'item_description',
  'order_type',
  'product.account_type',
  'created_at',
] as const;

export const WITHDRAWAL_FIELDS = [
  'withdrawal_datetime',
  'completed',
  'requested_amount',
  'amount',
  'profit_share',
  'account.account_id',
  'decline_reason',
  'created_at',
] as const;

/** The practice and competition accounts the dashboard itself leaves out of its account list. */
export const EXCLUDED_ACCOUNT_TYPES = ['e8trial', 'e8trialone', 'e8tournament', 'e8cr_tournament'] as const;

export const FINAL_STATES: readonly string[] = ['completed', 'failed'];

/** MetaTrader deal types for a buy and a sell; the dashboard's own trade list asks for exactly these two. */
export const TRADE_TYPES = [0, 1] as const;
