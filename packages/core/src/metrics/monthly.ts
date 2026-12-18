import type { Dataset } from '../model';
import { ratio, roundMoney } from '../util/money';
import { monthKey, monthRange } from '../util/time';
import { payoutValue } from './payout-value';

export interface MonthRow {
  month: string;
  fees: number;
  payouts: number;
  net: number;
  cumulativeNet: number;
  cumulativeRoi: number | null;
  challengeCount: number;
  tradeCount: number;
  /** Profit and loss inside the accounts, which is not cash until a payout. */
  tradingPnl: number;
}

export function computeMonthly(dataset: Dataset): MonthRow[] {
  const fees = new Map<string, number>();
  const payouts = new Map<string, number>();
  const bought = new Map<string, number>();
  const tradeCount = new Map<string, number>();
  const tradingPnl = new Map<string, number>();
  const add = (map: Map<string, number>, key: string, amount: number) => map.set(key, (map.get(key) ?? 0) + amount);
  for (const challenge of dataset.challenges) {
    if (challenge.purchasedAt === null) continue;
    const key = monthKey(challenge.purchasedAt);
    add(bought, key, 1);
    if (challenge.fee !== null) add(fees, key, challenge.fee);
  }
  for (const trade of dataset.trades) {
    const key = monthKey(trade.closedAt);
    add(tradeCount, key, 1);
    add(tradingPnl, key, trade.pnl);
  }
  for (const payout of dataset.payouts) {
    if (payout.status !== 'approved' || payout.requestedAt === null) continue;
    const key = monthKey(payout.requestedAt);
    add(payouts, key, payoutValue(payout));
  }
  const keys = [...bought.keys(), ...payouts.keys(), ...tradeCount.keys()].sort();
  const first = keys[0];
  const last = keys.at(-1);
  if (first === undefined || last === undefined) return [];

  let cumulativeNet = 0;
  let cumulativeFees = 0;
  return monthRange(first, last).map((month) => {
    const monthFees = roundMoney(fees.get(month) ?? 0);
    const monthPayouts = roundMoney(payouts.get(month) ?? 0);
    const net = roundMoney(monthPayouts - monthFees);
    cumulativeNet = roundMoney(cumulativeNet + net);
    cumulativeFees = roundMoney(cumulativeFees + monthFees);
    return {
      month,
      fees: monthFees,
      payouts: monthPayouts,
      net,
      cumulativeNet,
      cumulativeRoi: ratio(cumulativeNet, cumulativeFees),
      challengeCount: bought.get(month) ?? 0,
      tradeCount: tradeCount.get(month) ?? 0,
      tradingPnl: roundMoney(tradingPnl.get(month) ?? 0),
    };
  });
}
