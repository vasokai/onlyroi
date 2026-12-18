import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toIso, toNumber, toText } from '../../shared';
import { FIRM } from './meta';

const EXECUTED = 'executed';
const REJECTED_PAYOUTS: readonly string[] = ['failed', 'rejected', 'cancelled', 'canceled', 'declined'];

function payoutStatus(raw: string): PayoutStatus {
  if (raw === EXECUTED) return 'approved';
  return REJECTED_PAYOUTS.includes(raw) ? 'rejected' : 'processing';
}

export function toPayout({ externalId, data }: RawRecord): Payout {
  const account = toText(data.account_id);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: account ? entityId(FIRM, account) : null,
    requestedAt: toIso(data.created_at),
    status: payoutStatus(String(data.status)),
    // `trader_amount` is already after the profit split: requested_amount × profit_split_pct.
    listedAmount: toNumber(data.trader_amount) ?? 0,
    traderShare: 1,
  };
}

export function firstPayoutByAccount(payouts: readonly Payout[]): Map<string, string> {
  const first = new Map<string, string>();
  for (const { accountId, requestedAt } of payouts) {
    if (!accountId || !requestedAt) continue;
    const known = first.get(accountId);
    if (!known || requestedAt < known) first.set(accountId, requestedAt);
  }
  return first;
}
