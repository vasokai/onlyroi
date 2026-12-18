import type { Account, Trade } from '../model';
import { groupBy } from '../util/group';
import { MINUTE_MS } from '../util/time';
import { FALLBACK_ACCOUNT_SIZE } from './settings';

export interface Setup {
  openedAt: string;
  symbol: string;
  side: Trade['side'];
  resultPercent: number;
  copies: number;
}

interface Timed {
  trade: Trade;
  open: number;
  close: number;
  percent: number;
}

// A trade is a copy when an earlier one, same symbol and side, opened within the window and was still open.
function isCopy(row: Timed, earlier: readonly Timed[], windowMs: number): boolean {
  return earlier.some((other) => other.open >= row.open - windowMs && other.close > row.open);
}

function average(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

export function buildSetups(
  trades: readonly Trade[],
  accounts: readonly Account[],
  mergeWindowMinutes: number,
): Setup[] {
  const sizes = new Map(accounts.map((account) => [account.id, account.size]));
  const windowMs = mergeWindowMinutes * MINUTE_MS;
  const timed = trades
    .map((trade): Timed => {
      const size = sizes.get(trade.accountId) || FALLBACK_ACCOUNT_SIZE;
      return { trade, open: Date.parse(trade.openedAt), close: Date.parse(trade.closedAt), percent: trade.pnl / size };
    })
    .sort((a, b) => a.open - b.open);

  const setups: Setup[] = [];
  for (const group of groupBy(timed, (row) => `${row.trade.symbol}|${row.trade.side}`).values()) {
    group.forEach((row, index) => {
      if (isCopy(row, group.slice(0, index), windowMs)) return;
      // A trade recorded with no duration overlaps nothing, itself included, so it is always counted.
      const copies = group.filter(
        (other) =>
          other === row ||
          (other.open >= row.open - 1000 && other.open <= row.open + windowMs && other.open < row.close),
      );
      setups.push({
        openedAt: row.trade.openedAt,
        symbol: row.trade.symbol,
        side: row.trade.side,
        resultPercent: average(copies.map((copy) => copy.percent)),
        copies: copies.length,
      });
    });
  }
  return setups.sort((a, b) => a.openedAt.localeCompare(b.openedAt));
}
