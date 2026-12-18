import type { Trade } from '../model';
import { groupBy } from '../util/group';
import { ratio, roundMoney, sumMoney } from '../util/money';

export interface TradeStats {
  count: number;
  wins: number;
  losses: number;
  winRate: number | null;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number | null;
  averageWin: number | null;
  averageLoss: number | null;
  best: number;
  worst: number;
  net: number;
  averageResult: number | null;
}

export function summarizeResults(results: readonly number[]): TradeStats {
  const wins = results.filter((pnl) => pnl > 0);
  const losses = results.filter((pnl) => pnl < 0);
  const grossProfit = sumMoney(wins);
  const grossLoss = sumMoney(losses);
  const average = (total: number, count: number) => (count === 0 ? null : roundMoney(total / count));
  return {
    count: results.length,
    wins: wins.length,
    losses: losses.length,
    winRate: ratio(wins.length, results.length),
    grossProfit,
    grossLoss,
    profitFactor: ratio(grossProfit, -grossLoss),
    averageWin: average(grossProfit, wins.length),
    averageLoss: average(grossLoss, losses.length),
    best: results.length ? Math.max(...results) : 0,
    worst: results.length ? Math.min(...results) : 0,
    net: roundMoney(grossProfit + grossLoss),
    averageResult: average(grossProfit + grossLoss, results.length),
  };
}

export function summarizeTrades(trades: readonly Trade[]): TradeStats {
  return summarizeResults(trades.map((trade) => trade.pnl));
}

export const TRADE_GROUPINGS = ['symbol', 'weekday', 'hour'] as const;
export type TradeGrouping = (typeof TRADE_GROUPINGS)[number];

const KEY_OF: Record<TradeGrouping, (trade: Trade) => string> = {
  symbol: (trade) => trade.symbol,
  weekday: (trade) => String(new Date(trade.openedAt).getUTCDay()),
  hour: (trade) => String(new Date(trade.openedAt).getUTCHours()).padStart(2, '0'),
};

export interface TradeGroup {
  key: string;
  stats: TradeStats;
}

export function groupTradeStats(trades: readonly Trade[], grouping: TradeGrouping): TradeGroup[] {
  return [...groupBy(trades, KEY_OF[grouping])]
    .map(([key, group]) => ({ key, stats: summarizeTrades(group) }))
    .sort((a, b) => a.key.localeCompare(b.key));
}
