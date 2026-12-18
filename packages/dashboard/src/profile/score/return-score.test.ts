import { describe, expect, it } from 'vitest';
import { returnScore } from './return-score';
import { SCORE_TIERS } from './score-tiers';

describe('returnScore', () => {
  it('keeps one decimal and never rounds up', () => {
    expect(returnScore(2.68).tenths).toBe(26);
    expect(returnScore(2.99).tenths).toBe(29);
    expect(returnScore(2.3).tenths).toBe(23);
  });

  it('starts each tier exactly at its lower edge', () => {
    for (const tier of SCORE_TIERS) {
      expect(returnScore(tier.from / 10).tier.finish).toBe(tier.finish);
    }
  });

  it('stays on the tier below until the next edge is reached', () => {
    expect(returnScore(0.99).tier.finish).toBe('plain');
    expect(returnScore(2.49).tier.finish).toBe('frost');
    expect(returnScore(9.99).tier.finish).toBe('plasma');
    expect(returnScore(19.99).tier.finish).toBe('prism');
  });

  it('names the tier above, and none past the top', () => {
    expect(returnScore(3.2).next?.finish).toBe('gold-glitter');
    expect(returnScore(48).next).toBeNull();
  });

  it('treats a loss as 0.0x', () => {
    expect(returnScore(0).tenths).toBe(0);
    expect(returnScore(-1).tier.finish).toBe('plain');
  });

  it('lists the tiers from the lowest up', () => {
    const edges = SCORE_TIERS.map((tier) => tier.from);
    expect(edges).toEqual([...edges].sort((a, b) => a - b));
    expect(edges[0]).toBe(0);
  });
});
