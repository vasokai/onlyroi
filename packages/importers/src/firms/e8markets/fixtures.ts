import { GRAPHQL } from './meta';

// Shapes recorded from the E8 dashboard on 7 Dec 2026, with invented ids and figures.
export const SECRETS = ['Pw-fake-123', 'jane.trader', 'docs.example', 'Signed-fake'];

interface AccountSpec {
  number: string;
  subtype: string;
  state: string;
  start: string;
  close?: string | null;
  failReasons?: string[];
  balance?: number;
}

export const accountNode = ({
  number,
  subtype,
  state,
  start,
  close = null,
  failReasons = [],
  balance,
}: AccountSpec) => ({
  id: `uuid-${number}`,
  account_id: number,
  password: 'Pw-fake-123',
  username: 'jane.trader',
  doc_link: 'https://docs.example/contract.pdf',
  signed_at: 'Signed-fake',
  account_type_name: 'e8pro',
  account_subtype_name: subtype,
  start_datetime: start,
  end_datetime: close,
  close_datetime: close,
  deposit: 100000,
  initial_deposit: 100000,
  balance: balance ?? 100000,
  state,
  fail_reasons: failReasons,
  created_at: start,
});

export const tradeNode = (id: string, figures: { profit: number; swap: number; commission: number; type: number }) => ({
  id: `uuid-trade-${id}`,
  trade_id: id,
  open_datetime: '2026-06-03T12:29:48.000Z',
  close_datetime: '2026-06-03T12:47:50.000Z',
  volume: 0.4,
  symbol: 'XAUUSD',
  open_price: 2345.1,
  close_price: 2350.6,
  stop_loss: 0,
  take_profit: 2360,
  ...figures,
});

interface OrderSpec {
  number: string;
  state: string;
  price: number;
  paidAt: string | null;
  accounts?: string[];
}

export const orderNode = ({ number, state, price, paidAt, accounts = [] }: OrderSpec) => ({
  id: `uuid-order-${number}`,
  order_number: number,
  payment_datetime: paidAt,
  state,
  price,
  item_description: 'E8 Pro 100K',
  order_type: 'single',
  product: { account_type: 'e8pro' },
  accounts: accounts.map((account_id) => ({ account_id, account_type_name: 'e8pro' })),
  created_at: paidAt ?? '2026-06-01T08:50:00.000Z',
});

interface WithdrawalSpec {
  id: string;
  completed: boolean;
  amount: number | null;
  requested: number;
  declineReason?: string | null;
}

export const withdrawalNode = ({ id, completed, amount, requested, declineReason = null }: WithdrawalSpec) => ({
  id,
  withdrawal_datetime: '2026-07-10T10:00:00.000Z',
  completed,
  fully_completed: completed,
  requested_amount: requested,
  amount,
  profit_share: 80,
  account: { account_id: '700002' },
  decline_reason: declineReason,
  created_at: '2026-07-09T10:00:00.000Z',
});

export interface Scenario {
  accounts: unknown[];
  trades: Record<string, unknown[]>;
  orders: unknown[];
  withdrawals: unknown[];
}

// One purchase that passed phase 1 and failed funded, one still running, one paid for with nothing to show.
export const scenario = (): Scenario => ({
  accounts: [
    accountNode({ number: '700003', subtype: 'phase1', state: 'active', start: '2026-09-01T10:00:00.000Z' }),
    accountNode({
      number: '700002',
      subtype: 'funded',
      state: 'failed',
      start: '2026-06-21T09:00:00.000Z',
      close: '2026-08-01T15:00:00.000Z',
      failReasons: ['max_total_drawdown'],
      balance: 93563.41,
    }),
    accountNode({
      number: '700001',
      subtype: 'phase1',
      state: 'completed',
      start: '2026-06-01T09:05:00.000Z',
      close: '2026-06-20T18:00:00.000Z',
      balance: 108000,
    }),
  ],
  trades: {
    'uuid-700001': [
      tradeNode('5001', { profit: 220, swap: -1.5, commission: -2.8, type: 0 }),
      tradeNode('5002', { profit: -80, swap: 0, commission: -2.8, type: 1 }),
    ],
  },
  orders: [
    orderNode({ number: '9004', state: 'paid', price: 198, paidAt: '2026-10-01T09:00:00.000Z' }),
    orderNode({ number: '9003', state: 'paid', price: 298, paidAt: '2026-08-31T20:00:00.000Z' }),
    orderNode({ number: '9002', state: 'canceled', price: 498, paidAt: null }),
    orderNode({ number: '9001', state: 'paid', price: 498, paidAt: '2026-06-01T09:00:00.000Z', accounts: ['700001'] }),
  ],
  withdrawals: [
    withdrawalNode({ id: 'w-1', completed: true, amount: 1600, requested: 2000 }),
    withdrawalNode({ id: 'w-2', completed: false, amount: 400, requested: 500, declineReason: 'rules' }),
    withdrawalNode({ id: 'w-3', completed: false, amount: null, requested: 1000 }),
  ],
});

interface Body {
  operationName: string;
  variables: {
    filter: { account?: { eq: string } };
    pagination: { limit: number; start: number };
  };
}

function rowsFor(data: Scenario, { operationName, variables }: Body): [string, unknown[]] {
  switch (operationName) {
    case 'getAccounts':
      return ['accounts', data.accounts];
    case 'getTradeHistory':
      return ['trade_history', data.trades[variables.filter.account?.eq ?? ''] ?? []];
    case 'getOrders':
      return ['orders', data.orders];
    default:
      return ['withdrawals', data.withdrawals];
  }
}

/** Answers the four list queries the way the API does: the requested page, plus the row count of the whole list. */
export const routes = (data: Scenario = scenario()) => ({
  [`POST ${GRAPHQL}`]: (body: Body) => {
    const [root, rows] = rowsFor(data, body);
    const { limit, start } = body.variables.pagination;
    return { data: { [root]: { nodes: rows.slice(start, start + limit), totalRows: rows.length } } };
  },
});
