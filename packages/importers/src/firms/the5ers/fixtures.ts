import { API } from './meta';

// Invented data in the shapes the dashboard's script reads; no real account was available.
export const SECRETS = ['Jane Trader', 'jane.trader@example.com', 'Pw-fake-123', 'TRC-fake-wallet', 'inv-fake-9'];

const list = (results: unknown[]) => ({ message: 'ok', data: { results, total: results.length } });

export const accountRow = (tsAccountId: string, type: string, status: string) => ({
  _id: `aaaaaaaaaaaaaaaaaa${tsAccountId.slice(-6)}`,
  tsAccountId,
  type,
  status,
  tradingSystem: 'meta-trader-5',
  programConfigId: 'bbbbbbbbbbbbbbbbbbbbbbbb',
  createdAt: '2026-10-05T12:05:00.000Z',
  password: 'Pw-fake-123',
  user: { name: 'Jane Trader', email: 'jane.trader@example.com' },
  config: { hasSeen: true },
});

export const positionRow = (externalId: string, side: string, profitAndLoss: number) => ({
  externalId,
  symbol: 'XAUUSD',
  side,
  volume: 0.5,
  openDate: '2026-10-06T08:00:00.000Z',
  closeDate: '2026-10-06T09:30:00.000Z',
  entry: 2650.5,
  exit: 2655.1,
  sl: 0,
  tp: 2660,
  pips: 46,
  profitAndLoss,
  isSpotlighted: false,
});

export const purchaseRow = (purchaseId: string, status: string, extra: Record<string, unknown> = {}) => ({
  _id: `cccccccccccccccccc${purchaseId.slice(-6)}`,
  purchaseId,
  status,
  createdAt: '2026-10-05T12:00:00.000Z',
  asset: 'forex',
  providerData: { name: 'crypto', payer: 'Jane Trader', wallet: 'TRC-fake-wallet' },
  invoice: 'inv-fake-9',
  paymentData: { convertedPrice: 445.5, currency: 'USD', currencyRate: 1, originPrice: 495, discountMetadata: null },
  items: [
    {
      productId: 'dddddddddddddddddddddddd',
      productType: 'program',
      quantity: 1,
      unitPrice: 495,
      metadata: {
        productName: 'High Stakes',
        buyingPower: 100000,
        tradingSystem: 'meta-trader-5',
        tradingSystemFee: 0,
      },
    },
  ],
  ...extra,
});

export const payoutRow = (id: string, status: string, extra: Record<string, unknown> = {}) => ({
  _id: id,
  payoutId: `PO-${id}`,
  createdAt: '2026-11-20T10:00:00.000Z',
  status,
  amount: 1234.56,
  paymentMethod: 'crypto',
  programName: 'High Stakes 100K',
  tsAccountId: '26000002',
  sourceId: 'aaaaaaaaaaaaaaaaaa000002',
  metadata: {
    currency: 'USD',
    commission: 20,
    userPayoutAfterCommission: 987.65,
    walletAddress: 'TRC-fake-wallet',
    processedEvents: [{ status: 'SENT', createdAt: '2026-11-22T15:30:00.000Z' }],
  },
  ...extra,
});

/** An ended evaluation, an active funded account, a demo; a paid and a failed purchase; three payouts. */
export const scenarioRoutes = (): Record<string, unknown> => ({
  [`${API}/account/paginate`]: list([
    accountRow('26000001', 'evaluation', 'disabled'),
    accountRow('26000002', 'funded', 'active'),
    accountRow('26000003', 'demo', 'active'),
  ]),
  [`${API}/account/26000001/balance`]: {
    message: 'ok',
    data: { balance: 94000, equity: 94000, highWaterMark: 100500 },
  },
  [`${API}/account/26000002/balance`]: { message: 'ok', data: { balance: 101200, equity: 101350, highWaterMark: 0 } },
  [`${API}/position/closed/26000001`]: { results: [positionRow('7001', 'Sell', -120.456)], total: 1 },
  [`${API}/position/closed/26000002`]: {
    results: [positionRow('7002', 'Buy', 230), positionRow('7003', 'Correction', 15)],
    total: 2,
  },
  [`${API}/purchase`]: list([
    purchaseRow('ORD-1001', 'completed'),
    purchaseRow('ORD-1002', 'failed'),
    purchaseRow('ORD-1003', 'completed', {
      paymentData: { convertedPrice: 460, currency: 'EUR', currencyRate: 0.92, originPrice: 500 },
    }),
  ]),
  [`${API}/payout/paginate`]: list([
    payoutRow('eeeeeeeeeeeeeeeeeeeeeee1', 'paid'),
    payoutRow('eeeeeeeeeeeeeeeeeeeeeee2', 'pending_verification', { metadata: { currency: 'USD' }, amount: 300 }),
    payoutRow('eeeeeeeeeeeeeeeeeeeeeee3', 'declined'),
  ]),
});
