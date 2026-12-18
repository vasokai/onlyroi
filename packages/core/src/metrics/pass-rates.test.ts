import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { account, challenge } from '../testing/builders';
import { computePassRates } from './pass-rates';

describe('computePassRates', () => {
  it('rates each phase by its decided accounts and a challenge by whether it got funded', () => {
    const rates = computePassRates({
      ...EMPTY_DATASET,
      accounts: [
        account({ id: 'a1', status: 'passed' }),
        account({ id: 'a2', phase: 'phase2', status: 'passed' }),
        account({ id: 'a3', phase: 'funded' }),
        account({ id: 'b1', status: 'failed' }),
        account({ id: 'c1', status: 'passed' }),
        account({ id: 'c2', phase: 'phase2', status: 'failed' }),
        account({ id: 'd1', status: 'active' }),
      ],
      challenges: [
        challenge({ id: 'ca', accountIds: ['a1', 'a2', 'a3'] }),
        challenge({ id: 'cb', accountIds: ['b1'] }),
        challenge({ id: 'cc', accountIds: ['c1', 'c2'] }),
        challenge({ id: 'cd', accountIds: ['d1'] }),
        challenge({ id: 'ce', accountIds: [] }),
      ],
    });
    expect(rates.phase1).toBeCloseTo(2 / 3, 10);
    expect(rates.phase2).toBeCloseTo(1 / 2, 10);
    // The still-active challenge and the one with no known account are not decided.
    expect(rates.overall).toBeCloseTo(1 / 3, 10);
  });

  it('has no rate before anything is decided', () => {
    expect(computePassRates(EMPTY_DATASET)).toEqual({ phase1: null, phase2: null, overall: null });
  });
});
