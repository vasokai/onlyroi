import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { challenge, payout } from '../testing/builders';
import { computeOverview } from './overview';

describe('computeOverview', () => {
  it('counts only approved payouts, at the trader share', () => {
    const overview = computeOverview({
      ...EMPTY_DATASET,
      challenges: [challenge({ id: 'c1', fee: 70.85 }), challenge({ id: 'c2', fee: 70.85 })],
      payouts: [
        payout({ id: 'p1', listedAmount: 720, traderShare: 0.8 }),
        payout({ id: 'p2', listedAmount: 2885, traderShare: 0.8, status: 'rejected' }),
        payout({ id: 'p3', listedAmount: 2650, traderShare: 0.8, status: 'processing' }),
      ],
    });
    expect(overview.feesPaid).toBe(141.7);
    expect(overview.payoutsReceived).toBe(576);
    expect(overview.payoutsPending).toBe(2120);
    expect(overview.net).toBe(434.3);
    expect(overview.roi).toBeCloseTo(434.3 / 141.7, 10);
    expect(overview).toMatchObject({ payoutsListed: 720, rejectedCount: 1, netWithPending: 2554.3 });
  });

  it('reports unknown fees instead of treating them as free', () => {
    const overview = computeOverview({ ...EMPTY_DATASET, challenges: [challenge({ id: 'c1', fee: null })] });
    expect(overview.feesUnknownCount).toBe(1);
    expect(overview.feesPaid).toBe(0);
    expect(overview.roi).toBeNull();
  });
});
