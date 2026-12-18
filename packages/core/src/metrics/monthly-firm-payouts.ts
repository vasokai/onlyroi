import type { Dataset } from '../model';
import { roundMoney } from '../util/money';
import { monthKey } from '../util/time';
import { payoutValue } from './payout-value';

export interface FirmPayouts {
  firm: string;
  /** The trader's share of what that firm paid in the month. */
  amount: number;
  count: number;
}

/** For each month as `2026-07`, the firms that paid out in it, largest first. Undated payouts are left out. */
export function computeMonthlyFirmPayouts(dataset: Dataset): Map<string, FirmPayouts[]> {
  const months = new Map<string, Map<string, FirmPayouts>>();
  for (const payout of dataset.payouts) {
    if (payout.status !== 'approved' || payout.requestedAt === null) continue;
    const month = monthKey(payout.requestedAt);
    const firms = months.get(month) ?? new Map<string, FirmPayouts>();
    const entry = firms.get(payout.firm) ?? { firm: payout.firm, amount: 0, count: 0 };
    entry.amount = roundMoney(entry.amount + payoutValue(payout));
    entry.count += 1;
    firms.set(payout.firm, entry);
    months.set(month, firms);
  }
  return new Map([...months].map(([month, firms]) => [month, [...firms.values()].sort((a, b) => b.amount - a.amount)]));
}
