import { API } from './meta';

// Shapes recorded from the FundedNext API on 6 Dec 2026, with invented ids, figures and personal data.
export const SECRETS = [
  'Pw-fake-123',
  'Inv-fake-456',
  'jane.trader@example.com',
  'Jane',
  'Trader',
  '+10000000000',
  'cdn.example',
  'KYC-FAKE',
  'BP_1790000000',
  'storage.example',
  'Bridger',
];

const unixSeconds = (wallClock: string) => Date.parse(`${wallClock.replace(' ', 'T')}Z`) / 1000;

const paginator = (rows: unknown[], page = 1, lastPage = 1, perPage = 20) => ({
  current_page: page,
  data: rows,
  first_page_url: `${API}/page-1`,
  from: rows.length ? 1 : null,
  last_page: lastPage,
  last_page_url: `${API}/page-${lastPage}`,
  links: [{ active: true, label: '1', url: `${API}/page-1` }],
  next_page_url: null,
  path: '/',
  per_page: perPage,
  prev_page_url: null,
  to: rows.length || null,
  total: rows.length,
});

export interface AccountSpec {
  id: number;
  login: number;
  planType: string;
  title: string;
  size: number;
  breachedby?: string | null;
}

export const accountItem = ({ id, login, planType, title, size, breachedby = null }: AccountSpec) => ({
  id,
  login,
  customer_id: 1000001,
  customer: {
    id: 1000001,
    country_id: 31,
    first_name: 'Jane',
    last_name: 'Trader',
    email: 'jane.trader@example.com',
    phone: '+10000000000',
  },
  plan_id: 116,
  plan: {
    id: 116,
    title,
    type: planType,
    description: title,
    startingBalance: size,
    leverage: 100,
    next_plan: 115,
    package_id: 2,
    category_id: 1,
    icon: 'https://cdn.example/plan-icon.png',
  },
  type: title,
  size: `${size / 1000}K`,
  starting_balance: size,
  balance: size - 120.5,
  equity: size - 120.5,
  profit: -120.50000000000007,
  breached: breachedby ? 1 : 0,
  breachedby,
  comment: null,
  parent_account_id: null,
  parent_account: null,
  resetable: 1,
  password: 'Pw-fake-123',
  investor_password: 'Inv-fake-456',
  server_id: 11,
  server: { broker: 4, id: 11, server_type: 'mt5' },
  trades: [{ id: 385000001, profit: -120.5 }],
  account_rules: [{ id: 37, rule: 'News Profit Payout Cycle Revision', condition: 'NPPC', value: '1' }],
  agreement: { signed_name: 'Jane Trader' },
  kyc_verification: { document_number: 'KYC-FAKE-789' },
});

// The inactive list wraps its paginator once more than the active and breached lists do.
export const accountsPage = (items: unknown[], listType: string) => {
  const message = `${listType} accounts`;
  if (listType === 'inactive') return { message, data: { message, data: paginator(items) } };
  return { message, newly_updated: paginator([]), data: paginator(items) };
};

export interface TradeSpec {
  ticket: number;
  accountId: number;
  login: number;
  side: 'Buy' | 'Sell';
  opened: string;
  closed: string;
  profit: number;
  swap?: number;
  commission?: number;
  sl?: number;
  tp?: number;
}

export const tradeRow = ({ ticket, accountId, login, side, opened, closed, profit, swap = 0, ...rest }: TradeSpec) => ({
  id: ticket + 187000000,
  account_id: accountId,
  login,
  ticket,
  symbol: 'XAUUSD',
  type: side === 'Sell' ? 1 : 0,
  type_str: side,
  lots: 0.5,
  volume: 50,
  open_time: unixSeconds(opened),
  open_time_str: opened.replaceAll('-', '.'),
  close_time: unixSeconds(closed),
  close_time_str: closed,
  open_price: 4373.82,
  close_price: 4378.55,
  sl: rest.sl ?? 0,
  tp: rest.tp ?? 0,
  profit,
  swap,
  commission: rest.commission ?? -3.94,
  pips: '-489.000000',
  pnl_percentage: -2.45,
  rr_ratio: '1:3.04',
  trade_duration: '1:14:53',
  digits: 2,
  reason: 16,
  state: 0,
  is_news: 0,
  created_at: opened,
  updated_at: closed,
});

export const cycle = (accountId: number, login: number, createdAt: string, reason = 'New Cycle') => ({
  id: 5600000 + accountId,
  account_id: accountId,
  login,
  plan_id: 116,
  reason,
  created_at: createdAt,
  ending_at: '2040-05-25 23:45:00',
  updated_at: createdAt,
  deleted_at: null,
});

export const historyPage = (trades: unknown[], cycles: unknown[], page = 1, lastPage = 1) => ({
  message: 'Trade histories',
  data: {
    runningTrades: [],
    stats: { average_win_loss_trade: 0, balance: 0, profit_factor: 0, total_trades: trades.length, win_rate: 0 },
    trades: paginator(trades, page, lastPage, 10),
    trading_cycles: cycles,
  },
});

export interface OrderSpec {
  id: number;
  login: number;
  paid: number;
  createdAt: string;
  fundingPackage: string;
  status?: number;
  paymentsFor?: string;
}

export const orderRow = ({ id, login, paid, createdAt, fundingPackage, status = 1, paymentsFor }: OrderSpec) => ({
  id,
  created_at: createdAt,
  updated_at: createdAt,
  paid_amount: paid,
  login,
  funding_package: fundingPackage,
  size: '10K',
  plan_id: 116,
  status,
  payments_for: paymentsFor ?? 'Account Purchase',
  payment_method: 'Bridger Pay',
  transaction_id: 'BP_1790000000ab000000',
  coupon: null,
  discount: null,
  discount_type: null,
  reason: null,
  account_name: 'Jane Trader',
  invoice_path: 'https://storage.example/invoice.pdf',
  payment_proof: 'https://storage.example/proof.png',
});

export const ordersPage = (rows: unknown[]) => ({
  message: 'pending payment history',
  data: { orders: paginator(rows, 1, 1, 10) },
});

// The shape of a real disbursed row seen on 14 Dec 2026, with invented values.
export const payoutRow = (id: number, login: number, status: string, amount: number) => ({
  plan: 'Stellar Lite 2-Step FundedNext Account | 10K',
  requested_at: '13 Oct 2026, 7:40 AM',
  disbursed_at: status === 'Disbursed' ? '13 Oct 2026, 10:09 AM' : null,
  payment_method: 'usdc',
  size: '10K',
  amount,
  disbursement_amount: status === 'Disbursed' ? amount : null,
  status,
  login,
  group_id: `group-${id}`,
  tradovate_account_name: 'Jane Trader',
  wallet_transaction_id: 990001,
  is_competition: false,
  invoice_url: 'storage.example/invoice',
});

export const payoutsPage = (rows: unknown[]) => ({ data: { payouts_data: paginator(rows), rejected_count: 0 } });

// The firm lists nothing unless asked for a tab, and then only that tab's rows.
function payoutsOf(url: URL, rows: readonly unknown[]) {
  const wanted = url.searchParams.get('tab') === 'disbursed_payout' ? 'Disbursed' : 'Requested';
  const listed = url.searchParams.has('tab') ? rows.filter((row) => (row as { status: string }).status === wanted) : [];
  return payoutsPage(listed);
}

export const payoutStats = (count: number, total: number) => ({
  message: 'Payout history data fetched successfully',
  data: {
    disbursed_payout: { count, total },
    requested_payout: { count: 0, total: 0 },
    payout_list: { count: 0, total: 0 },
  },
});

export interface FakeApi {
  lists: Partial<Record<string, unknown[]>>;
  histories: Partial<Record<string, unknown[]>>;
  orders?: unknown[];
  payouts?: unknown[];
  stats?: unknown;
}

export function fakeApi({ lists, histories, orders = [], payouts = [], stats = payoutStats(0, 0) }: FakeApi) {
  return {
    [`${API}/api/v2/get-accounts`]: (url: URL) => {
      const listType = url.searchParams.get('type') ?? '';
      return accountsPage(lists[listType] ?? [], listType);
    },
    [`${API}/api/v1/trading-history`]: (url: URL) => {
      const pages = histories[url.searchParams.get('account_id') ?? ''] ?? [];
      return pages[Number(url.searchParams.get('page')) - 1] ?? historyPage([], []);
    },
    [`${API}/api/v1/pending-payment-history`]: ordersPage(orders),
    [`${API}/api/v2/payouts/history`]: (url: URL) => (url.searchParams.has('stats') ? stats : payoutsOf(url, payouts)),
  };
}
