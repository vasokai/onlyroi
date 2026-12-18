import type { FakeRoute } from '../../testing/fake-context';
import { ORIGIN } from './meta';

// Shapes recorded from the FTM dashboard on 7 Dec 2026, with invented ids, figures and personal data.
export const SECRETS = [
  'Jane Trader',
  '1 Example Street',
  'Exampleville',
  'EX1 2MP',
  'Exampleshire',
  'Nowhereland',
  'TXN-FAKE-1',
  'wallet-fake-1',
];

/** A server-component payload whose page component received `props`. */
export const flightPayload = (...props: Record<string, unknown>[]) =>
  [
    '0:{"b":"build-fake","f":[]}',
    '1:I["module-fake",["static/chunk.js"],"PageClient"]',
    '2:T1a,some text the page renders',
    ...props.map((prop, index) => `${index + 3}:${JSON.stringify(['$', '$L1', null, prop])}`),
  ].join('\n');

interface AccountSpec {
  accountNr: string;
  status: string;
  accountType?: string;
  label: string;
  order?: number | null;
  createdAt: string;
  passedAt?: string | null;
  breachedAt?: string | null;
  balance?: number;
}

export const accountRow = (spec: AccountSpec) => ({
  id: `6a00000000000000${spec.accountNr.slice(-6)}aa`,
  createdAt: spec.createdAt,
  status: spec.status,
  softBreachCount: 0,
  passedAt: spec.passedAt ?? null,
  breachedAt: spec.breachedAt ?? null,
  competitionId: null,
  accountType: spec.accountType ?? 'evaluation',
  accountNr: spec.accountNr,
  program: { currency: 'USD', description: spec.label, label: spec.label, startingBalance: 10000, target: 800 },
  rules: { mainProductId: 'prod-fake', profitTargetPercentage: 8, maxDrawdown: 10 },
  order: spec.order ?? null,
  subscription: null,
  payout: { payoutCycle: { enabled: false, maxWithdrawal: 0, targetPassed: false } },
  metrics: { currentBalance: spec.balance ?? 10000, currentEquity: spec.balance ?? 10000, winRate: 50 },
});

export const purchaseRow = (id: number, status: string, createdAt: string) => ({
  id,
  purchaseType: 'original-order',
  orderNumber: `FTM-ORD-${id}`,
  programName: '2 Step Plus',
  programType: '2-step',
  platformName: 'MetaTrader 5',
  accountSize: '10000',
  purchasePrice: '48.50',
  totalPrice: '38.80',
  discountCode: 'FAKE20',
  currency: 'USD',
  status,
  paymentMethod: 'card',
  transactionId: 'TXN-FAKE-1',
  hasAddOn: false,
  addOnValue: '0',
  addOnName: null,
  customerName: 'Jane Trader',
  billingAddress: '1 Example Street',
  billingPostalCode: 'EX1 2MP',
  billingCity: 'Exampleville',
  billingState: 'Exampleshire',
  billingCountry: 'Nowhereland',
  createdAt,
});

export const payoutRow = (amount: number, share: number, status: string, submittedAt: string) => ({
  amount,
  share,
  method: 'rise',
  status,
  submittedAt,
  destination: 'wallet-fake-1',
});

export const tradeRow = (id: string, accountNr: string, pnl: number, side = 'BUY') => ({
  id,
  platform: 'mt5',
  accountKey: `key-${accountNr}`,
  accountNr,
  symbol: 'XAUUSD',
  side,
  lots: 0.4,
  volume: 40,
  openPrice: 4410.72,
  closePrice: 4399.37,
  openTime: '2026-09-09T05:02:38.000Z',
  closeTime: '2026-09-09T05:03:36.000Z',
  pnl,
  commission: -2.8,
  sl: 0,
  tp: 4420.5,
  account: { id: 'acc-fake', accountNr, label: '2-Step Plus P1 - MetaTrader 5', platform: 'mt5' },
  journalCount: 0,
  tagIds: [],
});

const P1 = '2-Step Plus P1 - MetaTrader 5';
const P2 = '2-Step Plus P2 - MetaTrader 5';
const FUNDED = '2-Step Plus Funded - MetaTrader 5';

const PASSED_CHAIN = [
  accountRow({
    accountNr: 'FTM-100001',
    status: 'UPGRADED',
    label: P1,
    order: 900001,
    createdAt: '2026-08-13T10:00:00.000Z',
    passedAt: '2026-08-20T15:00:00.000Z',
  }),
  accountRow({
    accountNr: 'FTM-100002',
    status: 'UPGRADED',
    label: P2,
    createdAt: '2026-08-20T15:02:00.000Z',
    passedAt: '2026-08-28T12:00:00.000Z',
  }),
];
const FUNDED_ACCOUNT = accountRow({
  accountNr: 'FTM-100003',
  status: 'ACTIVE',
  accountType: 'funded',
  label: FUNDED,
  createdAt: '2026-08-28T12:03:00.000Z',
  balance: 10400,
});
const BREACHED_ACCOUNT = accountRow({
  accountNr: 'FTM-100004',
  status: 'BREACHED',
  label: P1,
  order: 900002,
  createdAt: '2026-09-01T09:00:00.000Z',
  breachedAt: '2026-09-09T05:04:00.000Z',
  balance: 8990,
});

const TRADE_PAGES: Record<string, unknown> = {
  first: {
    trades: [tradeRow('t-1', 'FTM-100004', -454, 'SELL'), tradeRow('t-2', 'FTM-100001', 320.5)],
    nextCursor: 'cursor-2',
    symbols: ['XAUUSD'],
  },
  'cursor-2': { trades: [tradeRow('t-3', 'FTM-999999', 10)], nextCursor: null, symbols: ['XAUUSD'] },
};

const MENU_ACCOUNTS = [...PASSED_CHAIN, FUNDED_ACCOUNT, BREACHED_ACCOUNT].map((row) => ({
  id: row.id,
  accountNr: row.accountNr,
  status: row.status,
  vipClaim: false,
}));

export const TRADES_URL = `${ORIGIN}/api/journal/trades`;

/** Two purchases that became accounts, two that were never charged, two payouts and three trades over two pages. */
export function scenarioRoutes(): Record<string, FakeRoute | unknown> {
  return {
    // The same account appears in more than one list, and a list of something else shares the name. The menu's
    // short list comes first, as the real page can send it: the id, number and status of each, and nothing else.
    [`flight:${ORIGIN}/accounts`]: flightPayload(
      { accounts: MENU_ACCOUNTS },
      { accounts: [...PASSED_CHAIN, FUNDED_ACCOUNT] },
      { accounts: [FUNDED_ACCOUNT] },
      { breachedAccounts: [BREACHED_ACCOUNT] },
      { accounts: [{ id: 'linked-1', provider: 'copier' }] },
    ),
    [`flight:${ORIGIN}/billing`]: flightPayload({
      purchases: [
        purchaseRow(900001, 'completed', '2026-08-13T09:55:00.000Z'),
        purchaseRow(900002, 'completed', '2026-09-01T08:55:00.000Z'),
        purchaseRow(900003, 'failed', '2026-08-13T09:50:00.000Z'),
        purchaseRow(900004, 'pending', '2026-09-20T09:50:00.000Z'),
      ],
    }),
    [`flight:${ORIGIN}/rewards`]: flightPayload({
      extracted: 500,
      payouts: [
        payoutRow(500, 80, 'Approved', '2026-10-01T10:00:00.000Z'),
        payoutRow(250, 0.8, 'Submitted', '2026-11-01T10:00:00.000Z'),
      ],
    }),
    [TRADES_URL]: (url: URL) => TRADE_PAGES[url.searchParams.get('cursor') ?? 'first'],
  };
}
