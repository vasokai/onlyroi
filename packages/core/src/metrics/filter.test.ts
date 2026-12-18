import { describe, expect, it } from 'vitest';
import { EMPTY_DATASET } from '../model';
import { challenge, trade } from '../testing/builders';
import { filterDataset } from './filter';

const dataset = {
  ...EMPTY_DATASET,
  challenges: [
    challenge({ id: 'c1', firm: 'acme', purchasedAt: '2026-06-10T00:00:00Z' }),
    challenge({ id: 'c2', firm: 'other', purchasedAt: '2026-07-10T00:00:00Z' }),
    challenge({ id: 'c3', firm: 'acme', purchasedAt: null }),
  ],
  trades: [trade({ id: 't1', firm: 'other', closedAt: '2026-07-11T00:00:00Z' })],
};

describe('filterDataset', () => {
  it('keeps undated records only when no date range is set', () => {
    expect(filterDataset(dataset, { firms: ['acme'] }).challenges.map((row) => row.id)).toEqual(['c1', 'c3']);
    expect(filterDataset(dataset, { from: '2026-06-01T00:00:00Z' }).challenges.map((row) => row.id)).toEqual([
      'c1',
      'c2',
    ]);
  });

  it('applies firm and range together', () => {
    const filtered = filterDataset(dataset, { firms: ['other'], to: '2026-07-10T23:59:59Z' });
    expect(filtered.challenges.map((row) => row.id)).toEqual(['c2']);
    expect(filtered.trades).toEqual([]);
  });
});
