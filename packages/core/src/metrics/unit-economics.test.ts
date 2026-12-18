import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { account, challenge, payout } from '../testing/builders';
import { computeUnitEconomics } from './unit-economics';

const NOW = new Date('2026-03-02T00:00:00Z');

describe('computeUnitEconomics', () => {
  it('spreads fees and payouts over challenges, funded accounts and days', () => {
    const economics = computeUnitEconomics(
      {
        ...EMPTY_DATASET,
        challenges: [
          challenge({ id: 'c1', purchasedAt: '2026-01-01T00:00:00Z', fee: 100 }),
          challenge({ id: 'c2', purchasedAt: '2026-01-10T00:00:00Z', fee: 200 }),
          challenge({ id: 'c3', fee: null }),
        ],
        accounts: [account({ id: 'f1', phase: 'funded' }), account({ id: 'a1' })],
        payouts: [
          payout({ id: 'p1', listedAmount: 1000, traderShare: 0.8 }),
          payout({ id: 'p2', listedAmount: 400, traderShare: 1 }),
          payout({ id: 'p3', listedAmount: 5000, status: 'rejected' }),
        ],
      },
      NOW,
    );
    expect(economics).toEqual({
      averageFee: 150,
      payoutPerChallenge: 400,
      netPerChallenge: 300,
      costPerFunded: 300,
      payoutPerFunded: 1200,
      averagePayout: 600,
      largestPayout: 800,
      daysTracked: 60,
      netPer30Days: 450,
      challengesPerPayout: 1.5,
    });
  });

  it('has nothing to say about an empty account', () => {
    const economics = computeUnitEconomics(EMPTY_DATASET, NOW);
    expect(economics.averageFee).toBeNull();
    expect(economics.daysTracked).toBeNull();
    expect(economics.netPer30Days).toBeNull();
  });
});
