import { describe, expect, it } from 'vitest';
import { trade } from '../testing/builders';
import { groupTradeStats, summarizeTrades } from './trade-stats';

const trades = [
  trade({ id: 't1', pnl: 300, symbol: 'NAS100', openedAt: '2026-01-05T14:10:00Z' }),
  trade({ id: 't2', pnl: -100, symbol: 'NAS100', openedAt: '2026-01-06T09:00:00Z' }),
  trade({ id: 't3', pnl: -50, symbol: 'XAUUSD', openedAt: '2026-01-06T14:30:00Z' }),
  trade({ id: 't4', pnl: 0, symbol: 'XAUUSD', openedAt: '2026-01-07T14:30:00Z' }),
];

describe('summarizeTrades', () => {
  it('counts a break-even trade as neither win nor loss', () => {
    expect(summarizeTrades(trades)).toMatchObject({
      count: 4,
      wins: 1,
      losses: 2,
      winRate: 0.25,
      grossProfit: 300,
      grossLoss: -150,
      profitFactor: 2,
      averageWin: 300,
      averageLoss: -75,
      best: 300,
      worst: -100,
      net: 150,
    });
  });

  it('has no profit factor without a loss', () => {
    expect(summarizeTrades([trade({ id: 't1', pnl: 10 })]).profitFactor).toBeNull();
  });
});

describe('groupTradeStats', () => {
  it('groups by UTC hour of the open', () => {
    const groups = groupTradeStats(trades, 'hour');
    expect(groups.map((group) => [group.key, group.stats.count])).toEqual([
      ['09', 1],
      ['14', 3],
    ]);
  });
});
