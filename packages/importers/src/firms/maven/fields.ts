// The row also names the broker's server and group, and who created it: none of that is kept.
export const CHALLENGE_FIELDS = [
  'id',
  'createdAt',
  'initialDeposit',
  'challenge.name',
  'challenge.displayKey',
  'challenge.totalPhases',
] as const;

export const ACCOUNT_FIELDS = [
  'id',
  'userChallengeId',
  'brokerTraderId',
  'phaseNumber',
  'funded',
  'locked',
  'initialDeposit',
  'balance',
  'replacedByTraderAccountId',
  'createdAt',
] as const;

/** From the Accounts page's own list, joined to an account by its login. */
export const STANDING_FIELDS = ['status', 'startDate', 'endDate'] as const;

// `paymentMethod` and where the money was sent stay out.
export const PAYOUT_FIELDS = ['id', 'createdAt', 'status', 'clientShare', 'profitSplit', 'traderAccountId'] as const;

// As the dashboard's own trade table reads them.
export const TRADE_FIELDS = [
  'id',
  'tradeId',
  'symbol',
  'direction',
  'lots',
  'volume',
  'entryPrice',
  'closePrice',
  'openTimestamp',
  'closeTimestamp',
  'stopLoss',
  'takeProfit',
  'commission',
  'netProfit',
  'profit',
] as const;

/** The only standing seen on a real account. Any other is taken to mean the account has ended. */
export const ACTIVE_STATUS = 'ACTIVE';
