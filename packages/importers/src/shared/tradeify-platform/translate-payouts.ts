import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '..';
const DEFAULT_SHARE = 0.8;

const STATUSES: Record<string, PayoutStatus> = { Approved: 'approved', Rejected: 'rejected' };

// A record without `uid` is the per-account total an earlier importer version stored; the list replaces it.
export function toPayout(firm: string, externalId: string, data: JsonObject): Payout | null {
  const amount = toNumber(data.amount);
  if (data.uid === undefined || amount === null || amount < 0) return null;
  const share = toNumber(data.share);
  const login = toText(data['account.traderAccountLogin']);
  return {
    id: entityId(firm, externalId),
    firm,
    externalId,
    accountId: login ? entityId(firm, login) : null,
    requestedAt: toIso(data.createdAt),
    // "Submitted" is a request the firm has not decided yet.
    status: STATUSES[String(data.status)] ?? 'processing',
    listedAmount: amount,
    traderShare: amount > 0 && share !== null && share <= amount ? share / amount : DEFAULT_SHARE,
  };
}
