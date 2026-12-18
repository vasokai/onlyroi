import type { Account, Trade } from '../model';
import { summarizeResults, type TradeStats } from '../metrics/trade-stats';
import { ratio, roundMoney } from '../util/money';
import { DAY_MS } from '../util/time';
import type { ReplaySettings } from './settings';
import { buildSetups } from './setups';

export interface ReplayPoint {
  openedAt: string;
  pnl: number;
  equity: number;
  drawdownPercent: number;
}

export interface ReplayResult {
  points: ReplayPoint[];
  stats: TradeStats;
  tradesTaken: number;
  copiesMerged: number;
  endingEquity: number;
  netProfit: number;
  returnOnCapital: number | null;
  highestEquity: number;
  lowestEquity: number;
  deepestDrawdownPercent: number;
  deepestDrawdownAmount: number;
  longestLosingStreak: number;
  daysCovered: number;
}

export function replayPersonalAccount(
  trades: readonly Trade[],
  accounts: readonly Account[],
  settings: ReplaySettings,
): ReplayResult {
  const setups = buildSetups(trades, accounts, settings.mergeWindowMinutes);
  const points: ReplayPoint[] = [];
  let equity = settings.capital;
  let peak = settings.capital;
  let lowest = settings.capital;
  let deepestPercent = 0;
  let deepestAmount = 0;
  let streak = 0;
  let longestStreak = 0;

  for (const setup of setups) {
    const base = settings.compound ? equity : settings.capital;
    const pnl = setup.resultPercent * settings.riskMultiplier * base;
    equity += pnl;
    peak = Math.max(peak, equity);
    lowest = Math.min(lowest, equity);
    const drawdownPercent = peak === 0 ? 0 : equity / peak - 1;
    deepestPercent = Math.min(deepestPercent, drawdownPercent);
    deepestAmount = Math.min(deepestAmount, equity - peak);
    if (pnl < 0) streak += 1;
    else if (pnl > 0) streak = 0;
    longestStreak = Math.max(longestStreak, streak);
    points.push({ openedAt: setup.openedAt, pnl: roundMoney(pnl), equity: roundMoney(equity), drawdownPercent });
  }

  const first = setups[0];
  const last = setups.at(-1);
  const netProfit = roundMoney(equity - settings.capital);
  return {
    points,
    stats: summarizeResults(points.map((point) => point.pnl)),
    tradesTaken: setups.length,
    copiesMerged: trades.length - setups.length,
    endingEquity: roundMoney(equity),
    netProfit,
    returnOnCapital: ratio(netProfit, settings.capital),
    highestEquity: roundMoney(peak),
    lowestEquity: roundMoney(lowest),
    deepestDrawdownPercent: deepestPercent,
    deepestDrawdownAmount: roundMoney(deepestAmount),
    longestLosingStreak: longestStreak,
    daysCovered: first && last ? Math.round((Date.parse(last.openedAt) - Date.parse(first.openedAt)) / DAY_MS) : 0,
  };
}
