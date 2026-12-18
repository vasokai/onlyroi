import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { payout } from '../testing/builders';
import { computeMonthlyFirmPayouts } from './monthly-firm-payouts';

describe('computeMonthlyFirmPayouts', () => {
  it('adds up each firm in each month, counting only what was approved and dated', () => {
    const months = computeMonthlyFirmPayouts({
      ...EMPTY_DATASET,
      payouts: [
        payout({ id: 'p1', firm: 'acme', requestedAt: '2026-07-02T00:00:00Z', listedAmount: 1000, traderShare: 0.8 }),
        payout({ id: 'p2', firm: 'acme', requestedAt: '2026-07-20T00:00:00Z', listedAmount: 500 }),
        payout({ id: 'p3', firm: 'other', requestedAt: '2026-07-05T00:00:00Z', listedAmount: 2000 }),
        payout({ id: 'p4', firm: 'other', requestedAt: '2026-08-05T00:00:00Z', listedAmount: 300, status: 'rejected' }),
        payout({ id: 'p5', firm: 'other', requestedAt: null, listedAmount: 300 }),
      ],
    });
    expect(months.get('2026-07')).toEqual([
      { firm: 'other', amount: 2000, count: 1 },
      { firm: 'acme', amount: 1300, count: 2 },
    ]);
    expect(months.has('2026-08')).toBe(false);
  });
});
