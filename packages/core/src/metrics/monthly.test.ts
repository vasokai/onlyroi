import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { challenge, payout, trade } from '../testing/builders';
import { computeMonthly } from './monthly';

describe('computeMonthly', () => {
  it('fills the months between the first and last record and runs a cumulative net', () => {
    const rows = computeMonthly({
      ...EMPTY_DATASET,
      challenges: [challenge({ id: 'c1', purchasedAt: '2026-11-03T10:00:00Z', fee: 100 })],
      payouts: [payout({ id: 'p1', requestedAt: '2027-01-15T00:00:00Z', listedAmount: 500 })],
    });
    expect(rows).toMatchObject([
      { month: '2026-11', fees: 100, payouts: 0, net: -100, cumulativeNet: -100, cumulativeRoi: -1, challengeCount: 1 },
      { month: '2026-12', fees: 0, payouts: 0, net: 0, cumulativeNet: -100, challengeCount: 0 },
      { month: '2027-01', fees: 0, payouts: 500, net: 500, cumulativeNet: 400, cumulativeRoi: 4 },
    ]);
  });

  it('counts the trades closed in each month and what they made inside the accounts', () => {
    const rows = computeMonthly({
      ...EMPTY_DATASET,
      challenges: [challenge({ id: 'c1', purchasedAt: '2026-11-03T10:00:00Z', fee: 100 })],
      trades: [
        trade({ id: 't1', closedAt: '2026-11-04T10:00:00Z', pnl: 50 }),
        trade({ id: 't2', closedAt: '2026-12-01T10:00:00Z', pnl: -20 }),
      ],
    });
    expect(rows).toMatchObject([
      { month: '2026-11', tradeCount: 1, tradingPnl: 50 },
      { month: '2026-12', tradeCount: 1, tradingPnl: -20, challengeCount: 0 },
    ]);
  });

  it('returns nothing when there is nothing dated', () => {
    expect(computeMonthly(EMPTY_DATASET)).toEqual([]);
  });
});
