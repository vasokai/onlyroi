// Shapes recorded from the Vest Markets API on 6 Dec 2026, with invented ids and figures.
const JULY_1 = 1782864000000;
const DAY = 86400000;

export const SECRETS = {
  payment: 'whop:biz_TEST0000:production:pay_TEST0000',
  primaryAccount: '99999999-0000-4000-8000-000000000099',
  user: '77777777-0000-4000-8000-000000000077',
  wallet: '0xfeedfacefeedfacefeedfacefeedfacefeedface',
} as const;

export const accountId = (n: number) => `a0000000-0000-4000-8000-00000000000${n}`;
export const planId = (tier: string) => `f0000000-0000-4000-8000-${tier.padEnd(12, '0').slice(0, 12)}`;

interface AccountOptions {
  status?: number;
  stage?: number;
  origin?: string;
  capital?: string;
  tier?: string;
  finalEquity?: string;
}

export const accountRow = (n: number, options: AccountOptions = {}) => {
  const { status = 4, stage = 1, origin = 'eval_purchase', capital = '5000.00000000', tier = 'Silver' } = options;
  return {
    id: accountId(n),
    root_account_id: accountId(n),
    account_type: 2,
    status,
    origin,
    plan_id: planId(tier.toLowerCase()),
    plan_name: `Vest Capital Evaluation Fee | 10% Goal | No Daily Loss Limit | 80/20 | ${tier}`,
    plan_product_type: 'eval',
    payment_id: origin === 'eval_promotion' ? '' : SECRETS.payment,
    wallet_address: SECRETS.wallet,
    initial_capital: capital,
    final_balance: '4.481667000000000000',
    final_equity: options.finalEquity ?? '4688.897226500000000',
    target_equity: '5500.00000000',
    max_drawdown_limit: (Number(capital) * 0.94).toFixed(8),
    max_drawdown_pct: '0.060000',
    max_daily_loss_pct: '0',
    max_profit_split_pct: '0.8000',
    stage,
    step: 1,
    steps_total: 1,
    attempt_index: n,
    stages: [{ kind: 'eval', ordinal: 1, profit_target: '500.00000000' }],
    created_at: JULY_1 + n * DAY,
    activated_at: JULY_1 + n * DAY + 60000,
    finalized_at: JULY_1 + (n + 5) * DAY,
    updated_at: JULY_1 + (n + 5) * DAY,
  };
};

export const positionRow = (n: number, account: string, symbol: string, side: 'long' | 'short', money: string[]) => {
  const [pnl = '0', fee = '0', funding = '0'] = money;
  return {
    positionId: `8e000000-0000-4000-8000-00000000000${n}`,
    accountId: account,
    accountType: 2,
    symbol,
    side,
    quantity: '9.2015',
    openPrice: '27435.500000000',
    closePrice: '27400.250000000',
    leverage: '50',
    collateral: '0',
    pnl,
    fee,
    funding,
    closeReason: 'stop_loss',
    openDate: JULY_1 + DAY,
    closeDate: JULY_1 + DAY + 3600000,
    createdAt: JULY_1 + DAY,
    updatedAt: JULY_1 + DAY + 3600000,
    stopLosses: [],
    takeProfits: [],
    orders: [{ order_id: `0d00000${n}`, account_id: account, user_id: SECRETS.user, fee: '6.311194', side: 'sell' }],
  };
};

export const payoutRow = (n: number, account: string, status = 'executed', createdDay = 3) => ({
  id: `11110000-0000-4000-8000-00000000000${n}`,
  account_id: account,
  target_account_id: SECRETS.primaryAccount,
  destination: 'main_account',
  status,
  failure_reason: null,
  requested_amount: '90.163556',
  trader_amount: '72.1308448',
  platform_amount: '18.0327112',
  profit_split_pct: '0.8000',
  initial_capital: '10000.00000000',
  attempt_index: 0,
  created_at: JULY_1 + createdDay * DAY,
  executed_at: JULY_1 + (createdDay + 1) * DAY,
  updated_at: JULY_1 + (createdDay + 1) * DAY,
});

export const catalogProduct = (tier: string, size: string, amount: string) => ({
  productId: `cc000000-0000-4000-8000-${tier.padEnd(12, '0').slice(0, 12)}`,
  planId: planId(tier.toLowerCase()),
  name: `Vest Capital Evaluation Fee | ${tier}`,
  description: 'One-step evaluation',
  productType: 'eval',
  price: { priceId: `price_${tier}`, amountMinor: Math.round(Number(amount) * 100), amount, currency: 'USD' },
  plan: { accountSize: size, stepGoal: '0.1' },
});
