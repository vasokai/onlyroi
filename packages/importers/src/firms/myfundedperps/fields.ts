// From `account` in the dashboard's core query; the rest of that answer is rules, curves and KYC review.
export const ACCOUNT_FIELDS = [
  '_id',
  'accountNumber',
  'name',
  'status',
  'stage',
  'startingBalance',
  'balance',
  'createdAt',
  'passedAt',
  'failedAt',
  'failureReason',
] as const;

export const FUNDED_LINK = 'fundingReview.fundedAccountId';

// Trade rows also carry `userId` and the account's own id; the account id is added from the query instead.
export const TRADE_FIELDS = [
  '_id',
  'status',
  'symbol',
  'side',
  'size',
  'entryPrice',
  'exitPrice',
  'openedAt',
  'closedAt',
  'realizedPnl',
  'fees',
  'funding',
] as const;

export const PAYOUT_FIELDS = [
  '_id',
  'status',
  'requestedAt',
  'amount',
  'grossDebit',
  'profitSplitPct',
  'sandbox',
] as const;

// `providerTransactionId` is on every purchase row and is deliberately absent here.
export const PURCHASE_FIELDS = [
  'orderNumber',
  'status',
  'createdAt',
  'paidAt',
  'amountCents',
  'refundedCents',
  'challengeTierKey',
  'startingBalance',
  'isTest',
  'account.name',
] as const;
