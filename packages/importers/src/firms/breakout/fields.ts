// The row also carries personal details and credentials; none of them is picked.
export const ACCOUNT_FIELDS = [
  'accountCode',
  'funded',
  'status',
  'dateCreated',
  'previousTradingAccountCode',
  'accountMetrics.startingBalance',
  'accountMetrics.currentBalance',
] as const;

// An order also repeats the buyer's personal details, which are left behind.
export const ORDER_FIELDS = ['id', 'status', 'productName', 'productSize', 'total', 'dateCreated'] as const;

export const PROFILE_FIELDS = ['accountNumber', 'accountType', 'accountStatus', 'accountPhase', 'date'] as const;

export const FILL_FIELDS = [
  'transaction_id',
  'position_transaction_id',
  'position_status',
  'pair',
  'time',
  'type',
  'price',
  'cost',
  'fee',
  'volume',
] as const;

// As the dashboard's own payout table reads them.
export const PAYOUT_FIELDS = ['id', 'account', 'amount', 'status', 'dateCreated'] as const;

export const ACCOUNT_TYPES = ['EVALUATION', 'FUNDED'] as const;
export const COMPLETED_ORDER = 'COMPLETED';
