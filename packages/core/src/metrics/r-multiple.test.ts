import { describe, expect, it } from 'vitest';
import { trade } from '../testing/builders';
import { averageR, rMultiple } from './r-multiple';

describe('rMultiple', () => {
  it('measures the move against the distance to the stop, in the direction of the trade', () => {
    expect(rMultiple(trade({ id: 't1', openPrice: 100, stopLoss: 90, closePrice: 120 }))).toBe(2);
    expect(rMultiple(trade({ id: 't2', side: 'sell', openPrice: 100, stopLoss: 110, closePrice: 105 }))).toBe(-0.5);
  });

  it('leaves out trades with no stop or a stop at the entry', () => {
    const trades = [
      trade({ id: 't1', openPrice: 100, stopLoss: 90, closePrice: 110 }),
      trade({ id: 't2', openPrice: 100, stopLoss: null, closePrice: 110 }),
      trade({ id: 't3', openPrice: 100, stopLoss: 100, closePrice: 110 }),
    ];
    expect(averageR(trades)).toBe(1);
    expect(averageR([])).toBeNull();
  });
});
