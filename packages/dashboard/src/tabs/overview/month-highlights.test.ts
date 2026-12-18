import type { MonthRow } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { monthHighlights } from './month-highlights';

const month = (payouts: number, fees: number) => ({ payouts, fees, net: payouts - fees }) as MonthRow;

describe('monthHighlights', () => {
  it('finds the best and hardest month and counts the months that paid', () => {
    expect(monthHighlights([null, month(0, 750), month(3857, 1050), month(0, 2125), month(4974, 0)])).toEqual({
      best: 4,
      hardest: 3,
      paidMonths: 2,
    });
  });

  it('has no best month when nothing gained and no hardest when nothing lost', () => {
    expect(monthHighlights([month(0, 100)])).toEqual({ best: null, hardest: 0, paidMonths: 0 });
    expect(monthHighlights([month(100, 0)])).toEqual({ best: 0, hardest: null, paidMonths: 1 });
  });
});
