import type { FirmSummary } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { firmSplits } from './firm-splits';

const firm = (slug: string, feesPaid: number, payoutsReceived: number) =>
  ({
    firm: slug,
    overview: { feesPaid, payoutsReceived, net: payoutsReceived - feesPaid, challengeCount: 1 },
  }) as unknown as FirmSummary;

describe('firmSplits', () => {
  it('puts the best net first', () => {
    const splits = firmSplits([firm('a', 500, 200), firm('b', 100, 900), firm('c', 300, 300)]);
    expect(splits.map((split) => split.firm)).toEqual(['b', 'c', 'a']);
  });

  it('scales every bar to the largest single amount, fees or payouts', () => {
    const [best, worst] = firmSplits([firm('a', 1000, 0), firm('b', 250, 500)]);
    expect(best).toMatchObject({ firm: 'b', feesShare: 0.25, payoutsShare: 0.5 });
    expect(worst).toMatchObject({ firm: 'a', feesShare: 1, payoutsShare: 0 });
  });

  it('leaves out a firm with no fees and no payouts', () => {
    expect(firmSplits([firm('a', 0, 0), firm('b', 100, 0)]).map((split) => split.firm)).toEqual(['b']);
  });
});
