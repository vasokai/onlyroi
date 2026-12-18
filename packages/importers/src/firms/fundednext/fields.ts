export const LIST_TYPES = ['active', 'inactive', 'breached'] as const;

export const ACCOUNT_FIELDS = [
  'login',
  'plan.type',
  'plan.title',
  'starting_balance',
  'balance',
  'breachedby',
] as const;

export const TRADE_FIELDS = [
  'ticket',
  'symbol',
  'type',
  'type_str',
  'lots',
  'open_time',
  'open_price',
  'close_time',
  'close_price',
  'sl',
  'tp',
  'profit',
  'swap',
  'commission',
] as const;

// `account_name`, `invoice_path`, `payment_proof` and `transaction_id` are on every order and stay out.
export const ORDER_FIELDS = [
  'id',
  'created_at',
  'paid_amount',
  'login',
  'funding_package',
  'status',
  'payments_for',
] as const;

// As seen on a disbursed payout row. Its wallet, invoice and payment method stay behind.
export const PAYOUT_FIELDS = [
  'group_id',
  'requested_at',
  'disbursed_at',
  'amount',
  'disbursement_amount',
  'status',
  'login',
  'is_competition',
] as const;

// The list is empty unless asked for one of these; they are the stats bucket names.
export const PAYOUT_TABS = ['requested_payout', 'disbursed_payout'] as const;

export const PAYOUT_TOTAL_FIELDS = ['count', 'total'] as const;

export const DISBURSED_TOTAL_ID = 'disbursed-total';
