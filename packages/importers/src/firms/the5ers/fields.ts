// `createdAt` is assumed on accounts and purchases: no script read it, so its absence only leaves a date empty.
export const ACCOUNT_FIELDS = ['_id', 'tsAccountId', 'type', 'status', 'tradingSystem', 'createdAt'] as const;

export const BALANCE_FIELDS = ['balance', 'equity'] as const;

// `providerData`, `invoice` and anything about the payer stay out.
export const PURCHASE_FIELDS = [
  'purchaseId',
  'status',
  'createdAt',
  'paymentData.convertedPrice',
  'paymentData.currency',
  'paymentData.currencyRate',
] as const;

export const PURCHASE_ITEM_FIELDS = [
  'productId',
  'productType',
  'quantity',
  'unitPrice',
  'metadata.productName',
  'metadata.buyingPower',
] as const;

export const PAYOUT_FIELDS = [
  '_id',
  'payoutId',
  'createdAt',
  'status',
  'reversalStatus',
  'amount',
  'tsAccountId',
  'metadata.userPayoutAfterCommission',
  'metadata.currency',
] as const;

export const TRADE_FIELDS = [
  'externalId',
  'symbol',
  'side',
  'volume',
  'openDate',
  'closeDate',
  'entry',
  'exit',
  'sl',
  'tp',
  'profitAndLoss',
] as const;

/** Practice and contest accounts cost nothing and pay nothing. */
export const SKIPPED_ACCOUNT_TYPES: readonly string[] = ['demo', 'competition'];

export const FINAL_ACCOUNT_STATUSES: readonly string[] = ['disabled'];

export const PROGRAM_PRODUCT = 'program';
