import type { FakeRoute } from '../../testing/fake-context';
import { ORIGIN } from './meta';

export const USER_ID = '7a1c0d52-0000-4000-8000-00000000u001';
const CHALLENGE_A = 'c0000000-0000-4000-8000-00000000000a';
const CHALLENGE_B = 'c0000000-0000-4000-8000-00000000000b';
export const PHASE1_A = 'a0000000-0000-4000-8000-0000000000a1';
export const PHASE2_A = 'a0000000-0000-4000-8000-0000000000a2';
export const PHASE1_B = 'a0000000-0000-4000-8000-0000000000b1';

// Money is in cents. The row is far wider on the real site; what matters here is what must never be kept.
function account(id: string, challenge: string, login: string, phase: number, extra: Record<string, unknown> = {}) {
  return {
    id,
    createdBy: USER_ID,
    createdAt: '2026-12-02T17:34:18.066Z',
    traderAccountKey: `mt5-${login}`,
    brokerTraderId: login,
    userChallengeId: challenge,
    phaseNumber: phase,
    initialDeposit: '1000000',
    balance: 1000000,
    funded: false,
    locked: false,
    replacedByTraderAccountId: null,
    brokerServer: 'MavenMarkets-Live7',
    brokerGroup: { name: 'real\\\\maven\\\\under50k', groupName: 'secret-group' },
    ...extra,
  };
}

function challenge(id: string, deposit: number, accounts: unknown[]) {
  return {
    id,
    createdAt: '2026-12-02T17:34:18.051Z',
    userId: USER_ID,
    orderId: 'o0000000-0000-4000-8000-000000000001',
    brokerServerId: 'server-uuid',
    initialDeposit: deposit,
    comment: 'Order created',
    challenge: { name: 'MT5 2 Step', displayKey: 'mt5-2-step', totalPhases: 3, brokerServerId: 'server-uuid' },
    tradersAccounts: accounts,
  };
}

const CHALLENGES = {
  userChallenges: [
    challenge(CHALLENGE_A, 1000000, [
      account(PHASE1_A, CHALLENGE_A, '10500001', 1, { balance: 1085000, replacedByTraderAccountId: PHASE2_A }),
      account(PHASE2_A, CHALLENGE_A, '10500002', 2, { balance: 1012050 }),
    ]),
    challenge(CHALLENGE_B, 5000000, [
      account(PHASE1_B, CHALLENGE_B, '10400001', 1, { initialDeposit: '5000000', balance: 4590000 }),
    ]),
  ],
};

const login = (number: number, status: string, endDate: string | null) => ({
  uuid: 'unused',
  login: number,
  status,
  startDate: '2026-12-02T17:34:18.066Z',
  endDate,
  accountType: 'MT5 2 Step',
  platform: 'MT5',
});

const LOGINS = {
  logins: [
    login(10500001, 'PASSED', '2026-12-08T09:00:00.000Z'),
    login(10500002, 'ACTIVE', null),
    login(10400001, 'BREACHED', '2026-11-20T15:30:00.000Z'),
  ],
  page: 1,
  pageSize: 100,
  totalRows: 3,
  totalPages: 1,
};

const trade = (tradeId: string, direction: string, netProfit: number) => ({
  id: `row-${tradeId}`,
  tradeId,
  symbol: 'EURUSD.m',
  direction,
  lots: 0.5,
  volume: 50000,
  entryPrice: 1.0841,
  closePrice: 1.0863,
  openTimestamp: '2026-12-03T08:00:00.000Z',
  closeTimestamp: '2026-12-03T09:30:00.000Z',
  stopLoss: 1.08,
  takeProfit: 0,
  commission: -3.5,
  netProfit,
  originalData: { comment: 'ea-magic-77', login: 10500001 },
});

const TRADES: Record<string, unknown[]> = {
  [PHASE1_A]: [trade('9001', 'BUY', 110.004), trade('9002', 'SELL', -40.5), trade('9003', 'BALANCE', 0)],
  [PHASE2_A]: [trade('9101', 'SELL', 120.5)],
  [PHASE1_B]: [],
};

const payout = (id: string, status: string, clientShare: number) => ({
  id,
  createdAt: '2026-12-10T12:00:00.000Z',
  status,
  clientShare,
  profitSplit: '0.8',
  paymentMethod: 'CRYPTO-ETHEREUM',
  destination: { address: '0xSECRETWALLET', holder: 'Jane Trader' },
});

const PAYOUTS = {
  data: [payout('w-1', 'APPROVED', 56000), payout('w-2', 'IN_REVIEW', 21000), payout('w-3', 'REJECTED', 98000)],
  page: 1,
  pageSize: 100,
  totalRows: 3,
  totalPages: 1,
};

const paged = (rows: unknown[]) => ({ data: rows, page: 1, pageSize: 100, totalRows: rows.length, totalPages: 1 });

export function scenarioRoutes(): Record<string, FakeRoute | unknown> {
  return {
    [`${ORIGIN}/api/trader-accounts`]: CHALLENGES,
    [`${ORIGIN}/api/accounts`]: LOGINS,
    [`${ORIGIN}/api/dashboard-service/trades`]: (url: URL) =>
      paged(TRADES[url.searchParams.get('traderAccountId') ?? ''] ?? []),
    [`${ORIGIN}/api/wallet-service/withdraw/user/${USER_ID}`]: PAYOUTS,
  };
}
