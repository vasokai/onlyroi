import { EMPTY_DATASET, type Dataset } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { buildChallengeRows } from './challenge-rows';

const dataset: Dataset = {
  ...EMPTY_DATASET,
  challenges: [
    {
      id: 'acme:c1',
      firm: 'acme',
      externalId: 'c1',
      program: '2 Step',
      size: 10000,
      purchasedAt: '2026-06-01T00:00:00.000Z',
      fee: 100,
      feeSource: 'firm',
      accountIds: ['acme:a1', 'acme:a2'],
    },
    {
      id: 'acme:c2',
      firm: 'acme',
      externalId: 'c2',
      program: '2 Step',
      size: 10000,
      purchasedAt: '2026-07-01T00:00:00.000Z',
      fee: null,
      feeSource: 'unknown',
      accountIds: [],
    },
  ],
  payouts: [
    {
      id: 'p1',
      firm: 'acme',
      externalId: 'p1',
      accountId: 'acme:a2',
      requestedAt: null,
      status: 'approved',
      listedAmount: 500,
      traderShare: 0.8,
    },
    {
      id: 'p2',
      firm: 'acme',
      externalId: 'p2',
      accountId: 'acme:a2',
      requestedAt: null,
      status: 'rejected',
      listedAmount: 900,
      traderShare: 0.8,
    },
  ],
};

describe('buildChallengeRows', () => {
  it('adds up approved payouts along the chain, newest purchase first', () => {
    const rows = buildChallengeRows(dataset);
    expect(rows.map((row) => row.challenge.externalId)).toEqual(['c2', 'c1']);
    expect(rows[1]).toMatchObject({ paidOut: 400, net: 300 });
  });

  it('has no net while the fee is unknown', () => {
    expect(buildChallengeRows(dataset)[0]?.net).toBeNull();
  });
});
