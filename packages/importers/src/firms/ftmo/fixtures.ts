import { API } from './meta';

// Shapes recorded from the FTMO dashboard on 7 Dec 2026, with invented logins, figures and documents.
export const SECRETS = ['doc-fake-0001', 'Jane Trader', 'jane.trader@example.com'];

const money = (value: number, currency = 'USD') => ({ value, decimal: 2, currency });

interface AccountSpec {
  login: number;
  type: string;
  status: string;
  result: string;
  size?: number;
  balance?: number;
  hasAccountAnalysis?: boolean;
}

export const accountItem = ({
  login,
  type,
  status,
  result,
  size = 1_000_000,
  balance = size,
  hasAccountAnalysis = true,
}: AccountSpec) => ({
  login,
  platform: 'MT5',
  region: 'eu',
  type,
  balance: money(balance),
  initialBalance: money(size),
  equity: money(balance),
  end: '2026-01-30T23:59:59.000Z',
  status,
  result,
  hasAccountAnalysis,
  hasMentorApp: false,
  isVisible: true,
  isCanceled: false,
  isUnlimited: true,
  premium: 0,
  reactivationExpiryDate: '2026-03-01T00:00:00.000Z',
  productLine: 'two_step',
  todaysProfit: money(0),
});

interface MetrixSpec {
  login: number;
  stage: string;
  start: string;
  end: string;
  balance: number;
  days: Array<{ date: string; tradesCount: number }>;
}

export const metrixBody = ({ login, stage, start, end, balance, days }: MetrixSpec) => ({
  login,
  platform: 'MT5',
  currency: 'USD',
  info: {
    accountStart: start,
    accountEnd: end,
    accountStageType: stage,
    accountProductType: 'FTMO',
    accountStatus: 'ended',
    accountResult: 'failed',
    rewardStatus: 'created',
    productLine: 'two_step',
    initialBalance: money(1_000_000),
    traderName: 'Jane Trader',
  },
  dailySummary: days.map((day) => ({ ...day, lots: 0.5, realizedProfit: money(710) })),
  statistics: { balance: money(balance), equity: money(balance) },
  objectives: {},
  tradingDays: [],
  rewardInfo: null,
  rewardOnDemandInformation: null,
  loyaltyRewards: {},
});

export const journalTrade = (ticket: string, netProfit: number, orderType = 'buy') => ({
  ticket,
  orderType,
  closedAt: '2026-01-12T14:30:00',
  symbol: 'US100.cash',
  volume: 0.5,
  duration: 600,
  netProfit,
});

export const journalDay = (date: string, trades: unknown[]) => ({
  date,
  currency: 'USD',
  netProfit: 0,
  tradesCount: trades.length,
  trades,
  balanceCurve: [],
});

interface BillingSpec {
  orderNumber: number;
  status?: string;
  amount?: number;
  currency?: string;
  size?: number;
  dateOfPayment?: string | null;
}

export const billingItem = ({
  orderNumber,
  status = 'paid',
  amount = 10_448,
  currency = 'USD',
  size = 1_000_000,
  dateOfPayment = '2026-01-09T10:15:00.000Z',
}: BillingSpec) => ({
  accountSize: money(size),
  orderNumber,
  dateOfOrder: '2026-01-09T10:00:00.000Z',
  dateOfPayment,
  amountToPay: money(amount, currency),
  invoicingAmount: money(amount, currency),
  status,
  accountTypeName: 'FTMO',
  platform: 'MT5',
  documents: [{ orderNumber, createdAt: '2026-01-09T10:16:00.000Z', documentId: 'doc-fake-0001', type: 'invoice' }],
});

export const OVERVIEW = `${API}/api/v1/account/overview`;
export const BILLINGS = `${API}/api/v1/billings`;
export const metrixUrl = (login: number | string) => `${API}/api/v1/metrix/${login}`;
export const journalUrl = (login: number | string, day: string) =>
  `${API}/api/v1/trading-journal/${login}/calendar/${day}`;

// 520000001 passed and became 520000002; 520000003 has no analysis page (404); 520000004 never had one.
export const scenarioRoutes = () => ({
  [OVERVIEW]: {
    accountOverviewItems: [
      accountItem({ login: 520000001, type: 'challenge', status: 'ended', result: 'passed' }),
      accountItem({ login: 520000002, type: 'verification', status: 'ended', result: 'failed', balance: 900_000 }),
      accountItem({ login: 520000003, type: 'challenge', status: 'ended', result: 'ignored' }),
      accountItem({
        login: 520000004,
        type: 'challenge',
        status: 'paused',
        result: 'ignored',
        hasAccountAnalysis: false,
      }),
      accountItem({ login: 520000009, type: 'free_trial', status: 'ended', result: 'failed' }),
    ],
    modificationRequests: [],
    hasOrder: true,
    hasActiveTrialAccount: false,
  },
  [metrixUrl(520000001)]: metrixBody({
    login: 520000001,
    stage: 'challenge',
    // As the firm gives it: midnight of the first day, hours before the payment of that same day.
    start: '2026-01-09T00:00:01+01:00',
    end: '2026-01-20T12:00:00+01:00',
    balance: 1_100_000,
    days: [
      { date: '2026-01-12', tradesCount: 2 },
      { date: '2026-01-13', tradesCount: 0 },
    ],
  }),
  [journalUrl(520000001, '2026-01-12')]: journalDay('2026-01-12', [
    journalTrade('9001', 7.1),
    journalTrade('9002', -423.56, 'sell'),
  ]),
  [metrixUrl(520000002)]: metrixBody({
    login: 520000002,
    stage: 'verification',
    start: '2026-01-20T13:00:00+01:00',
    end: '2026-01-28T18:00:00+01:00',
    balance: 905_000,
    days: [{ date: '2026-01-21', tradesCount: 1 }],
  }),
  [journalUrl(520000002, '2026-01-21')]: journalDay('2026-01-21', [journalTrade('9003', -950)]),
  [BILLINGS]: {
    hasClientOlderBillingThanThreshold: false,
    items: [
      billingItem({ orderNumber: 20000400 }),
      billingItem({ orderNumber: 20000300, amount: 55_538, size: 10_000_000 }),
      billingItem({ orderNumber: 20000201, amount: 8_900, currency: 'EUR', dateOfPayment: '2025-12-01T08:00:00.000Z' }),
      billingItem({ orderNumber: 20000202, status: 'canceled', dateOfPayment: null }),
    ],
  },
});
