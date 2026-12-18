import type { Trade } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { symbolBreakdown } from './symbol-breakdown';

const trade = (symbol: string, pnl: number) => ({ symbol, pnl }) as Trade;

describe('symbolBreakdown', () => {
  it('counts and sums by symbol, the most traded first', () => {
    const trades = [trade('NAS100', 10), trade('XAUUSD', -5.5), trade('XAUUSD', 2.25)];
    expect(symbolBreakdown(trades)).toEqual([
      { symbol: 'XAUUSD', count: 2, net: -3.25 },
      { symbol: 'NAS100', count: 1, net: 10 },
    ]);
  });
});
