import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { challenge, payout } from '../testing/builders';
import { computeNetCurve } from './net-curve';
import { computeOverview } from './overview';

describe('computeNetCurve', () => {
  const dataset = {
    ...EMPTY_DATASET,
    challenges: [
      challenge({ id: 'c1', fee: 100, purchasedAt: '2026-01-05T10:00:00.000Z' }),
      challenge({ id: 'c2', fee: 60, purchasedAt: '2026-03-01T09:00:00.000Z' }),
      challenge({ id: 'c3', fee: 40, purchasedAt: null }),
      challenge({ id: 'c4', fee: null, purchasedAt: '2026-02-01T09:00:00.000Z' }),
    ],
    payouts: [
      payout({ id: 'p1', requestedAt: '2026-03-01T15:00:00.000Z', listedAmount: 500, traderShare: 0.8 }),
      payout({ id: 'p2', requestedAt: '2026-04-01T15:00:00.000Z', listedAmount: 900, status: 'rejected' }),
    ],
  };

  it('starts at zero, steps down on a fee and up on a received payout, one point a day', () => {
    expect(computeNetCurve(dataset)).toEqual([
      { at: '2026-01-05T10:00:00.000Z', net: 0, fees: 0 },
      { at: '2026-01-05T10:00:00.000Z', net: -140, fees: 140 },
      { at: '2026-03-01T09:00:00.000Z', net: 200, fees: 200 },
    ]);
  });

  it('ends on the overview net', () => {
    expect(computeNetCurve(dataset).at(-1)?.net).toBe(computeOverview(dataset).net);
  });

  it('is empty when nothing has a date', () => {
    expect(computeNetCurve(EMPTY_DATASET)).toEqual([]);
  });
});
