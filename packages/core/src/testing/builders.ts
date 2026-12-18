import type { Account, Challenge, Payout, Trade } from '../model';

export function account(overrides: Partial<Account> & Pick<Account, 'id'>): Account {
  return {
    firm: 'acme',
    externalId: overrides.id,
    phase: 'phase1',
    status: 'active',
    failReason: null,
    startedAt: '2026-01-01T00:00:00Z',
    endedAt: null,
    size: 10_000,
    balance: null,
    nextAccountId: null,
    ...overrides,
  };
}

export function challenge(overrides: Partial<Challenge> & Pick<Challenge, 'id'>): Challenge {
  return {
    firm: 'acme',
    externalId: overrides.id,
    program: '2-Step 10K',
    size: 10_000,
    purchasedAt: '2026-01-01T00:00:00Z',
    fee: 100,
    feeSource: 'firm',
    accountIds: [],
    ...overrides,
  };
}

export function payout(overrides: Partial<Payout> & Pick<Payout, 'id'>): Payout {
  return {
    firm: 'acme',
    externalId: overrides.id,
    accountId: null,
    requestedAt: '2026-02-01T00:00:00Z',
    status: 'approved',
    listedAmount: 1000,
    traderShare: 1,
    ...overrides,
  };
}

export function trade(overrides: Partial<Trade> & Pick<Trade, 'id'>): Trade {
  return {
    firm: 'acme',
    accountId: 'a1',
    ticket: overrides.id,
    symbol: 'NAS100',
    side: 'buy',
    quantity: 1,
    openedAt: '2026-01-05T14:00:00Z',
    openPrice: null,
    closedAt: '2026-01-05T15:00:00Z',
    closePrice: null,
    stopLoss: null,
    takeProfit: null,
    pnl: 0,
    ...overrides,
  };
}
