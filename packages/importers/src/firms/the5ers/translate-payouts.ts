import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '../../shared';
import { the5ersMeta } from './meta';

const FIRM = the5ersMeta.slug;

const STATUSES: Record<string, PayoutStatus> = {
  paid: 'approved',
  sent: 'approved',
  approved: 'approved',
  done: 'approved',
  declined: 'rejected',
  cancelled: 'rejected',
  failed: 'rejected',
  payment_failed: 'rejected',
  reverted: 'rejected',
};

/** `userPayoutAfterCommission` is what reaches the trader, so it is listed whole with a share of 1. */
export function toPayout(externalId: string, data: JsonObject): Payout | null {
  const received = toNumber(data['metadata.userPayoutAfterCommission']) ?? toNumber(data.amount);
  if (received === null || received < 0) return null;
  const account = toText(data.tsAccountId);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: account ? entityId(FIRM, account) : null,
    requestedAt: toIso(data.createdAt),
    status: STATUSES[String(data.reversalStatus ?? data.status)] ?? 'processing',
    listedAmount: received,
    traderShare: 1,
  };
}
