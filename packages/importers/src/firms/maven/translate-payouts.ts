import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toText } from '../../shared';
import { mavenMeta } from './meta';
import { fromCents } from './money';

const FIRM = mavenMeta.slug;

// The dashboard's own reading of each status: ADDED and IN_REVIEW show as Processing, APPROVED as Paid.
const STATUSES: Record<string, PayoutStatus> = {
  ADDED: 'processing',
  IN_REVIEW: 'processing',
  APPROVED: 'approved',
  CANCELLED: 'rejected',
  REJECTED: 'rejected',
};

/** `clientShare` is the trader's part of the payout, so it is listed whole with a share of 1. */
export function toPayout(externalId: string, data: JsonObject): Payout | null {
  const received = fromCents(data.clientShare);
  if (received === null || received < 0) return null;
  const account = toText(data.traderAccountId);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: account ? entityId(FIRM, account) : null,
    requestedAt: toIso(data.createdAt),
    status: STATUSES[String(data.status)] ?? 'processing',
    listedAmount: received,
    traderShare: 1,
  };
}
