import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { account, payout } from '../testing/builders';
import { computeFunnel } from './funnel';

describe('computeFunnel', () => {
  it('leaves active accounts out of the pass rate', () => {
    const funnel = computeFunnel({
      ...EMPTY_DATASET,
      accounts: [
        account({ id: 'a1', status: 'passed' }),
        account({ id: 'a2', status: 'failed' }),
        account({ id: 'a3', status: 'failed' }),
        account({ id: 'a4', status: 'active' }),
        account({ id: 'f1', phase: 'funded' }),
        account({ id: 'f2', phase: 'funded', status: 'failed' }),
      ],
      payouts: [payout({ id: 'p1', accountId: 'f1' }), payout({ id: 'p2', accountId: 'f2', status: 'rejected' })],
    });
    expect(funnel.phases.map((row) => row.phase)).toEqual(['phase1', 'funded']);
    expect(funnel.phases[0]).toMatchObject({ total: 4, active: 1, passed: 1, failed: 2 });
    expect(funnel.phases[0]?.passRate).toBeCloseTo(1 / 3, 10);
    expect(funnel.fundedPaidCount).toBe(1);
    expect(funnel).toMatchObject({ fundedCount: 2, fundedActiveCount: 1, toFundedRate: null, inactivityCount: 0 });
  });
});
