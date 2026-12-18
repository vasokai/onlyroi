// Shapes recovered from the Alpha Capital API in Dec 2026, with invented ids, figures and secrets.
export const SECRETS = [
  'master-pass-111',
  'investor-pass-222',
  'ACGMarkets-Demo',
  'Jane Trader',
  'invoice.example',
  'certificate.example',
  'txn-998877',
  '55500001',
  'feedface-0000',
];

const STAGE_STATUS: Record<string, string> = { 'Phase 1': 'Evaluation', 'Phase 2': 'Verification' };

export const accountRow = (id: number, login: string, stage: string, progress: string, startDate: string) => ({
  id,
  login_id: login,
  platform: 'mt5',
  nickname: 'Jane Trader',
  status: STAGE_STATUS[stage] ?? 'Qualified',
  raw_status: STAGE_STATUS[stage] ?? 'Qualified',
  stage,
  progress,
  type: stage === 'Qualified' ? 'qualified' : 'evaluation',
  is_active: progress === 'In Progress',
  is_disqualified: progress === 'Failed',
  challenge_name: 'Alpha Pro 10K 8%',
  plan_type: 'Alpha Pro 8%',
  broker: 'ACG Markets Limited',
  server: 'ACGMarkets-Demo',
  account_size: 10000.0,
  password: 'master-pass-111',
  risk: 'No Risk',
  risk_flag: 'at_risk',
  profit_split: 80,
  payout_type: 1,
  payout_in_days: 6,
  start_date: startDate,
  expiry_date: null,
  balance: 10250.5,
  equity: 10250.5,
  balance_source: 'stored',
  pnl: 250.5,
  daily_headroom: null,
  target_progress: null,
});

export const accountsPage = (rows: unknown[], next: string | null = null) => ({
  accounts: { count: rows.length, next, previous: null, page_number: 1, page_size: 100, results: rows },
});

export const envelope = (rows: unknown[], next: string | null = null) => ({
  count: rows.length,
  next,
  previous: null,
  page_number: 1,
  page_size: 100,
  results: rows,
});

export const detail = (id: number, login: string, successor: unknown, breaches: string[] = []) => ({
  account_information: {
    id,
    login_id: login,
    user_id: 55500001,
    platform: 'mt5',
    name: 'Jane Trader',
    nickname: 'Jane Trader',
    password: 'master-pass-111',
    investor_password: 'investor-pass-222',
    sharable_id: 'feedface-0000',
    group: 'ACGd\\demo Qualified raw',
    breached_at: breaches.length ? '{"balance": 9194.41, "equity": 9194.41}' : null,
    succeeding_account: successor,
    challenge: { id: 84, plan_type: 'Alpha Pro 8%', Price: '67', steps: 2, server: 'ACGMarkets-Demo' },
  },
  day_wise_stats: [],
  flashcard: { login_id: login, platform: 'mt5', account_size: '10000' },
  recent_trades: [],
  recent_trades_summary: { closed: 0, date: null, net_profit: 0 },
  risk_status: {
    level: breaches.length ? 'hard_breach' : 'ok',
    count: breaches.length,
    hard_breach: { count: breaches.length, hard_breaches: breaches },
    warnings: [],
  },
  statistics: { total_trades: 1, wins: 1, losses: 0, net_profit: 98 },
});

export const tradeRow = (positionId: string, openUtc: string, closeUtc: string, netProfit: number) => ({
  position_id: positionId,
  symbol: 'XAUUSD.raw',
  side: 'Sell',
  volume: 0.4,
  open_price: openUtc ? 4140.69 : 0,
  close_price: 4127.38,
  open_time: openUtc,
  close_time: closeUtc,
  open_time_utc: openUtc,
  close_time_utc: closeUtc,
  profit: netProfit + 2,
  commission: -2,
  swap: 0,
  net_profit: netProfit,
  stop_loss: null,
  take_profit: 4100.5,
  opened_via: 'Mobile terminal',
  is_ea: false,
  exit_reason: 'TP hit',
  partial_history: false,
  platform: 'mt5',
});

export const trades = (rows: unknown[]) => ({ count: rows.length, results: rows });

export const orderRow = (paymentId: string, login: string | null, amount: number, status = 'succeeded') => ({
  payment_id: paymentId,
  transaction_id: 'txn-998877',
  purchase_date: '2026-09-22',
  amount_value: amount,
  account_login_id: login ?? '',
  account_size: '10000',
  plan: 'Alpha Pro 8%',
  challenge_name: 'Jane Trader',
  payment_status: status,
  payment_type: 'nuvei',
  invoice_url: 'https://invoice.example/contract.pdf',
  buy_again: { available: true, challenge_id: 84, plan_type: 'Alpha Pro 8%', reason: null, step: 2 },
  meta_data: { EA: true, host: 'pay.example', payout_policy: 'Biweekly', platform: 'mt5' },
});

export const payoutRow = (reference: string, login: string, amount: number, status = 'Approved') => ({
  id: reference,
  reference,
  login_id: login,
  requested_on: '2026-10-26T08:00:00.000000Z',
  amount,
  status,
  method: 'RISE',
  type: 'Profit Share',
  certificate: 'https://certificate.example/cert.pdf',
});
