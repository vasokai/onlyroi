export const USER_ID = 'aaaaaaaaaaaaaaaaaaaaaaa1';

export const LABELS = {
  phase1: 'Classic 2-Step Challenge Phase I $10,000 MT5 FX',
  phase2: 'Classic 2-Step Challenge Phase II $10,000 MT5 FX',
  funded: 'Classic 2-Step Funded $10,000 MT5 FX',
};

export const listRow = (login: string, status: string, label: string, extra: Record<string, unknown> = {}) => ({
  id: `bbbbbbbbbbbbbbbbbb${login.slice(-6)}`,
  status,
  login,
  platform: 'MetaTrader5',
  label,
  description: label,
  breachReason: null,
  ...extra,
});

interface StatsInput {
  status: string;
  startDate: string;
  passedAt?: string;
  breachedAt?: string;
  breachReason?: string | null;
  currentBalance: number;
}

export const statsBody = (login: string, input: StatsInput) => ({
  account: {
    _id: `cccccccccccccccccc${login.slice(-6)}`,
    login,
    status: input.status,
    startDate: input.startDate,
    firstTradeDate: input.startDate,
    passedAt: input.passedAt ?? '',
    breachedAt: input.breachedAt ?? '',
    breachReason: input.breachReason ?? null,
    breachMessage: null,
    propPlanId: 'dddddddddddddddddddddddd',
    platformLogin: '',
    programDetails: { fundingBalance: 10000, profitSharePercentage: 80, maxDailyLossLimitPercent: 3, maxLossLimit: 10 },
  },
  addons: [],
  payout: { totalApprovedPayouts: 0, totalProfitPayouts: 2927.6000000000004, totalCompletedPayouts: 9103 },
  statistics: { startingBalance: 10000, currentBalance: input.currentBalance, currentProfit: 0, trades: 0 },
});

export const tradeRow = (ticket: string, figures: { pnl: number; swap: number; commissions: number }) => ({
  ticket,
  symbol: 'XAUUSD',
  side: 'SELL',
  volume: 0.4,
  lots: 0.4,
  contracts: 0,
  openTime: '2026-11-02T12:29:48.000Z',
  closeTime: '2026-11-02T12:47:50.000Z',
  tradeDate: '2026-11-02T12:29:48.000Z',
  createdAt: '2026-11-02T12:48:26+00:00',
  openPrice: 2708.1,
  closePrice: 2701.8,
  sl: 0,
  tp: 2690.22,
  ...figures,
});

export const orderRow = (orderId: number, account: string, createdAt: string) => ({
  _id: `eeeeeeeeeeeeeeeeee${account.slice(-6)}`,
  orderId,
  createdAt,
  total: '70.85',
  currency_symbol: '$',
  planName: LABELS.phase1,
  account,
  status: 'completed',
});

export const meBody = {
  _id: USER_ID,
  email: 'jane@example.com',
  firstName: 'Jane',
  lastName: 'Trader',
  phone: '+10000000000',
};

export const payoutRow = (uid: number, login: string, status: string, amount: number, share: number) => ({
  _id: 'eeeeeeeeeeeeeeeeeeeeeeee',
  uid,
  uniqueId: String(uid),
  amount,
  share,
  status,
  method: 'Rise',
  createdAt: '2026-11-21T16:17:12.395Z',
  propUser: USER_ID,
  fields: [{ name: 'riseEmail', value: 'jane@example.com' }],
  history: [{ by: 'Jane Trader' }],
  account: { _id: 'ffffffffffffffffffffffff', traderAccountLogin: login, server: 'TradeifyFX-Live', propUser: USER_ID },
});

export const payoutListBody = {
  totalEarning: 200,
  data: [
    payoutRow(2261, '3100003', 'Approved', 250, 200),
    payoutRow(2458, '3100003', 'Rejected', 2885, 2308),
    payoutRow(2797, '3100003', 'Submitted', 2650, 2120),
  ],
};

const ACCOUNTS = [
  { login: '3100001', status: 'UPGRADED', label: LABELS.phase1 },
  { login: '3100002', status: 'UPGRADED', label: LABELS.phase2 },
  { login: '3100003', status: 'ACTIVE', label: LABELS.funded },
  { login: '3100004', status: 'BREACHED', label: LABELS.phase1 },
  { login: '3100005', status: 'UPGRADED', label: LABELS.phase1 },
  { login: '3100006', status: 'BREACHED', label: LABELS.phase2 },
];

// When 3100002 opens, both 3100001 and 3100005 have passed; it must take 3100001, the later pass.
const STATS: Record<string, StatsInput> = {
  '3100001': {
    status: 'UPGRADED',
    startDate: '2026-11-01T10:00:00.000Z',
    passedAt: '2026-11-03T11:35:33.000Z',
    currentBalance: 10512,
  },
  '3100002': {
    status: 'UPGRADED',
    startDate: '2026-11-03T11:36:57.000Z',
    passedAt: '2026-11-05T09:00:00.000Z',
    currentBalance: 11020,
  },
  '3100003': { status: 'ACTIVE', startDate: '2026-11-05T09:01:30.000Z', currentBalance: 12657.3 },
  '3100004': {
    status: 'BREACHED',
    startDate: '2026-11-01T10:05:00.000Z',
    breachedAt: '2026-11-02T15:00:00.000Z',
    breachReason: 'MaxDailyDrawdownBreached',
    currentBalance: 9690,
  },
  '3100005': {
    status: 'UPGRADED',
    startDate: '2026-11-01T10:10:00.000Z',
    passedAt: '2026-11-03T11:30:00.000Z',
    currentBalance: 10530,
  },
  '3100006': {
    status: 'BREACHED',
    startDate: '2026-11-03T11:40:00.000Z',
    breachedAt: '2026-11-04T16:00:00.000Z',
    breachReason: 'MaxDrawdownBreached',
    currentBalance: 8990,
  },
};

/** A whole account as the platform serves it, under the firm's own API address and account-list path. */
export function scenarioRoutes(API: string, listPath: string, listExtra: Record<string, unknown> = {}) {
  const routes: Record<string, unknown> = {
    [`${API}${listPath}`]: ACCOUNTS.map((row) => listRow(row.login, row.status, row.label, listExtra)),
    [`${API}/auth/v1/me`]: meBody,
    [`${API}/order/user/${USER_ID}`]: (url: URL) => ({
      data:
        url.searchParams.get('status') === 'all'
          ? [
              orderRow(2000001, '3100001', '2026-11-01T09:58:00.000Z'),
              orderRow(2000004, '3100004', '2026-11-01T10:03:00.000Z'),
              orderRow(2000005, '3100005', '2026-11-01T10:08:00.000Z'),
            ]
          : [],
    }),
    // Without the page's filter the real endpoint answers with an empty list.
    [`POST ${API}/payout/user/${USER_ID}`]: (filter: unknown) =>
      JSON.stringify(filter) === JSON.stringify({ id: USER_ID, status: 'All' }) ? payoutListBody : { data: [] },
  };
  for (const { login } of ACCOUNTS) {
    const stats = STATS[login];
    if (stats) routes[`${API}/v1/accounts/${login}/stats`] = statsBody(login, stats);
    routes[`${API}/v1/accounts/${login}/closed-trades`] =
      login === '3100001' ? [tradeRow('1065001', { pnl: -273.2, swap: -0.5, commissions: -1.2 })] : [];
  }
  return routes;
}
