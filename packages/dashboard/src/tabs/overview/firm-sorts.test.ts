import type { FirmSummary } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { sortFirms } from './firm-sorts';

const firm = (slug: string, net: number, roi: number | null, challengeCount: number) =>
  ({ firm: slug, overview: { net, roi, challengeCount } }) as unknown as FirmSummary;

const rows = [firm('a', 100, 0.5, 3), firm('b', -50, -1, 9), firm('c', 400, null, 1)];
const order = (sorted: FirmSummary[]) => sorted.map((row) => row.firm);

describe('sortFirms', () => {
  it('puts the best and the worst result first', () => {
    expect(order(sortFirms(rows, 'best'))).toEqual(['c', 'a', 'b']);
    expect(order(sortFirms(rows, 'worst'))).toEqual(['b', 'a', 'c']);
  });

  it('ranks by ROI with a firm that has none last', () => {
    expect(order(sortFirms(rows, 'roi'))).toEqual(['a', 'b', 'c']);
  });

  it('ranks by challenges bought', () => {
    expect(order(sortFirms(rows, 'challenges'))).toEqual(['b', 'a', 'c']);
  });
});
