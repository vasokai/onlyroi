export const ACCOUNT_FIELDS = [
  'login',
  'platform',
  'type',
  'status',
  'result',
  'productLine',
  'initialBalance.value',
  'initialBalance.decimal',
  'balance.value',
  'balance.decimal',
  'end',
] as const;

// `rewardInfo` was null on every account seen, so nothing about rewards is read yet.
export const METRIX_FIELDS = [
  'info.accountStart',
  'info.accountEnd',
  'info.accountStageType',
  'info.accountProductType',
  'info.initialBalance.value',
  'info.initialBalance.decimal',
  'statistics.balance.value',
  'statistics.balance.decimal',
] as const;

export const TRADE_FIELDS = ['ticket', 'orderType', 'closedAt', 'symbol', 'volume', 'duration', 'netProfit'] as const;

// `documents` (invoices) is on every billing item and stays out.
export const ORDER_FIELDS = [
  'orderNumber',
  'dateOfOrder',
  'dateOfPayment',
  'amountToPay.value',
  'amountToPay.decimal',
  'amountToPay.currency',
  'accountSize.value',
  'accountSize.decimal',
  'status',
  'accountTypeName',
  'platform',
] as const;

export const SKIPPED_ACCOUNT_TYPES: readonly string[] = ['free_trial'];
export const FINAL_STATUS = 'ended';
