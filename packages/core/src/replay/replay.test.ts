import { describe, expect, it } from 'vitest';
import { account, trade } from '../testing/builders';
import { replayPersonalAccount } from './replay';
import { DEFAULT_REPLAY_SETTINGS } from './settings';

const accounts = [account({ id: 'a1', size: 10_000 }), account({ id: 'a2', size: 50_000 })];

describe('replayPersonalAccount', () => {
  it('merges copies of one trade at their average percentage', () => {
    const result = replayPersonalAccount(
      [
        trade({
          id: 't1',
          accountId: 'a1',
          pnl: 200,
          openedAt: '2026-01-05T14:00:00Z',
          closedAt: '2026-01-05T15:00:00Z',
        }),
        trade({
          id: 't2',
          accountId: 'a2',
          pnl: 500,
          openedAt: '2026-01-05T14:02:00Z',
          closedAt: '2026-01-05T15:00:00Z',
        }),
      ],
      accounts,
      DEFAULT_REPLAY_SETTINGS,
    );
    expect(result.tradesTaken).toBe(1);
    expect(result.copiesMerged).toBe(1);
    expect(result.netProfit).toBe(150);
  });

  it('does not merge a trade opened after the earlier one closed', () => {
    const result = replayPersonalAccount(
      [
        trade({ id: 't1', pnl: 100, openedAt: '2026-01-05T14:00:00Z', closedAt: '2026-01-05T14:05:00Z' }),
        trade({ id: 't2', pnl: 100, openedAt: '2026-01-05T14:10:00Z', closedAt: '2026-01-05T14:20:00Z' }),
      ],
      accounts,
      DEFAULT_REPLAY_SETTINGS,
    );
    expect(result.tradesTaken).toBe(2);
  });

  it('counts a trade whose open and close times are the same', () => {
    const instant = '2026-01-05T14:00:00Z';
    const result = replayPersonalAccount(
      [trade({ id: 't1', pnl: 100, openedAt: instant, closedAt: instant })],
      accounts,
      DEFAULT_REPLAY_SETTINGS,
    );
    expect(result.netProfit).toBe(100);
  });

  it('sizes on current equity when compounding, and tracks drawdown and streaks', () => {
    const rows = [
      trade({ id: 't1', pnl: 1000, openedAt: '2026-01-05T10:00:00Z', closedAt: '2026-01-05T11:00:00Z' }),
      trade({ id: 't2', pnl: -500, openedAt: '2026-01-06T10:00:00Z', closedAt: '2026-01-06T11:00:00Z' }),
      trade({ id: 't3', pnl: -500, openedAt: '2026-01-07T10:00:00Z', closedAt: '2026-01-07T11:00:00Z' }),
    ];
    const fixed = replayPersonalAccount(rows, accounts, { ...DEFAULT_REPLAY_SETTINGS, riskMultiplier: 2 });
    expect(fixed.endingEquity).toBe(10_000);
    expect(fixed.highestEquity).toBe(12_000);
    expect(fixed.deepestDrawdownAmount).toBe(-2000);
    expect(fixed.longestLosingStreak).toBe(2);
    expect(fixed.daysCovered).toBe(2);

    const compounded = replayPersonalAccount(rows, accounts, { ...DEFAULT_REPLAY_SETTINGS, compound: true });
    expect(compounded.endingEquity).toBe(9927.5);
  });
});
