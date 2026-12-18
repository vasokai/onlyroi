// Shapes from the MyFundedPerps Convex queries captured on 6 Dec 2026, with invented ids and figures.
export const EVAL_ID = 'jh7evalaaaaaaaaaaaaaaaaaaaaaaaa1';
export const FUNDED_ID = 'jh7fundbbbbbbbbbbbbbbbbbbbbbbbb2';
export const FAILED_ID = 'jh7failcccccccccccccccccccccccc3';
export const USER_ID = 'us7secretuserddddddddddddddddddd';
export const CERTIFICATE = 'cert0secret0000000000000000000001';
export const SECRETS = [
  USER_ID,
  'trader@example.com',
  'pi_secret0001',
  '0xabc0000000000000000000000000000000000def',
  CERTIFICATE,
];

export const balanceRow = (id: string, identity: Record<string, unknown> = {}) => ({
  _id: id,
  anchors: { dayKey: '2026-10-19', dayStartEquity: 9730.5, dayWithdrawals: 0 },
  balance: 10450.25,
  ...identity,
});

// `dashboard:getDashboardCore`, read on 10 Dec 2026; rules, curves and product terms are trimmed.
export const dashboardCore = (id: string, account: Record<string, unknown> = {}, fundedAccountId?: string) => ({
  account: {
    _id: id,
    balance: 10450.25,
    createdAt: 1792400000000,
    passedAt: null,
    failedAt: null,
    failureReason: null,
    isMock: false,
    resetCount: 0,
    ...account,
  },
  anchors: { dayKey: '2026-10-19', dayStartEquity: 9730.5, dayWithdrawals: 0 },
  fundingReview: fundedAccountId
    ? { fundedAccountId, status: 'approved', certificateToken: CERTIFICATE, kycModerationComment: null }
    : null,
  passCertificateToken: CERTIFICATE,
  product: { productName: 'Elite', planKey: 'elite', sizeKey: '10K', profitSplitPct: 80 },
});

export const tradeRow = (id: string, accountId: string, extra: Record<string, unknown> = {}) => ({
  _id: id,
  _creationTime: 1792418400000,
  accountId,
  userId: USER_ID,
  symbol: 'BTC',
  coin: 'BTCUSDT',
  marketId: 'binance|BTCUSDT',
  provider: 'binance',
  marketCategory: 'crypto',
  side: 'short',
  status: 'closed',
  size: 0.25,
  entrySize: 0.25,
  entryPrice: 81960.5,
  exitPrice: 81890,
  openedAt: 1792418865303,
  closedAt: 1792419086187,
  leverage: 10,
  marginMode: 'isolated',
  realizedPnl: 18.428,
  fees: 12.485716,
  funding: 0,
  closeReason: 'Take Profit',
  liquidationPrice: 88930.4,
  journal: null,
  sharing: { enabled: false },
  filledEntryNotionalAtoms: { $integer: '/gAAAAAAAAA=' },
  userExposureBucket: { modelKey: 'elite', sizeKey: '10K' },
  ...extra,
});

export const tradePage = (page: unknown[], continueCursor = 'done', isDone = true) => ({
  continueCursor,
  isDone,
  page,
  pageStatus: null,
  splitCursor: null,
});

export const payoutRow = (id: string, accountId: string, extra: Record<string, unknown> = {}) => ({
  _id: id,
  accountId,
  amount: 80.43,
  cashAmount: 80.43,
  cycleProfit: 100.54,
  grossDebit: 100.5375,
  profitSplitPct: 80,
  requestedAt: 1792476077124,
  decidedAt: 1792476116430,
  status: 'paid',
  method: 'rise',
  note: null,
  sandbox: false,
  storeCreditAmount: 0,
  storeCreditBoostPct: null,
  storeCreditGranted: 0,
  ...extra,
});

export const payoutContext = (payouts: unknown[]) => ({
  account: { _id: FUNDED_ID },
  cycle: {},
  gates: {},
  payouts,
  pendingPayout: null,
  riseEmail: 'trader@example.com',
  riseOnboarding: { walletAddress: '0xabc0000000000000000000000000000000000def' },
  sandbox: false,
  terms: {},
});

export const purchaseRow = (orderNumber: string, status: string, accountNumbers: string[], amountCents = 7400) => {
  const accounts = accountNumbers.map((accountNumber) => ({
    accountNumber,
    name: 'Elite 5K Challenge',
    refunded: false,
  }));
  return {
    orderNumber,
    createdAt: 1792905007401,
    paidAt: status === 'paid' ? 1792905068252 : null,
    status,
    amountCents,
    originalAmountCents: 9900,
    storeCreditAppliedCents: 2500,
    refundedCents: 0,
    partiallyRefunded: false,
    hasRefundReceipt: false,
    isTest: false,
    challengeTierKey: 'elite-5K',
    startingBalance: 5000,
    profitSplitPct: 80,
    quantity: 1,
    paymentProvider: 'unifold',
    providerTransactionId: 'pi_secret0001',
    customerEmail: 'trader@example.com',
    ...(accounts[0] ? { account: accounts[0] } : {}),
    accounts,
  };
};
