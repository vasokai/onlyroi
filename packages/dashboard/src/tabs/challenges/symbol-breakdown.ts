import { roundMoney, type Trade } from '@onlyroi/core';

export interface SymbolTotal {
  symbol: string;
  count: number;
  net: number;
}

/** Trades counted and summed by symbol, the most traded first. */
export function symbolBreakdown(trades: readonly Trade[]): SymbolTotal[] {
  const totals = new Map<string, SymbolTotal>();
  for (const { symbol, pnl } of trades) {
    const total = totals.get(symbol) ?? { symbol, count: 0, net: 0 };
    total.count += 1;
    total.net = roundMoney(total.net + pnl);
    totals.set(symbol, total);
  }
  return [...totals.values()].sort((a, b) => b.count - a.count || a.symbol.localeCompare(b.symbol));
}
