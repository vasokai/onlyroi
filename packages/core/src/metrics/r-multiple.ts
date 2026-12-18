import type { Trade } from '../model';

/** The result in units of what was risked: the move in the trade's favour over the distance to its stop. */
export function rMultiple(trade: Trade): number | null {
  if (trade.openPrice === null || trade.closePrice === null || trade.stopLoss === null) return null;
  const risk = Math.abs(trade.openPrice - trade.stopLoss);
  if (risk === 0) return null;
  const move = trade.side === 'buy' ? trade.closePrice - trade.openPrice : trade.openPrice - trade.closePrice;
  return move / risk;
}

export function averageR(trades: readonly Trade[]): number | null {
  const multiples = trades.flatMap((trade) => rMultiple(trade) ?? []);
  if (multiples.length === 0) return null;
  return multiples.reduce((total, value) => total + value, 0) / multiples.length;
}
