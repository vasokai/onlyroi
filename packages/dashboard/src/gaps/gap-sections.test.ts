import { EMPTY_DATASET, findGaps, type Challenge } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { gapSections } from './gap-sections';

const challenge = (id: string, overrides: Partial<Challenge> = {}): Challenge => ({
  id,
  firm: 'acme',
  externalId: id,
  program: '2-Step',
  size: 50_000,
  purchasedAt: '2026-01-01T00:00:00Z',
  fee: 149,
  feeSource: 'estimate',
  accountIds: [],
  ...overrides,
});

describe('gapSections', () => {
  const dataset = {
    ...EMPTY_DATASET,
    challenges: [
      challenge('a'),
      challenge('b'),
      challenge('c', { size: 100_000, fee: null, feeSource: 'unknown' }),
      challenge('d', { firm: 'other', feeSource: 'firm' }),
    ],
  };

  it('groups what is open by firm and by product, and leaves complete firms out', () => {
    const [fees, ...rest] = gapSections(dataset, findGaps(dataset));
    expect(rest).toEqual([]);
    expect(fees).toMatchObject({ field: 'challenge.fee', total: 3, open: 3 });
    expect(fees?.firms.map((firm) => firm.firm)).toEqual(['acme']);
    expect(fees?.firms[0]?.groups.map((group) => [group.label, group.rows.length])).toEqual([
      ['2-Step · $50,000', 2],
      ['2-Step · $100,000', 1],
    ]);
  });

  it('keeps a row the user has filled in, so it can be changed later', () => {
    const filled = challenge('a', { fee: 120, feeSource: 'user', corrected: ['challenge.fee'] });
    const settled = { ...dataset, challenges: [filled, ...dataset.challenges.slice(1)] };
    const [fees] = gapSections(settled, findGaps(settled));
    expect(fees).toMatchObject({ total: 3, open: 2 });
    expect(fees?.firms[0]?.groups[0]?.rows.map((row) => row.gap?.kind ?? 'settled')).toEqual(['settled', 'estimate']);
  });
});
