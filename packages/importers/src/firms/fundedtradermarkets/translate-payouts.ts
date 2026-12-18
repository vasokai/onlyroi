import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber } from '../../shared';
import { fundedTraderMarketsMeta } from './meta';

const FIRM = fundedTraderMarketsMeta.slug;

const STATUSES: Record<string, PayoutStatus> = { Approved: 'approved', Rejected: 'rejected' };

// `share` is read as a percentage above 1 and as a fraction up to 1.
function traderShare(share: number | null): number {
  if (share === null || share <= 0) return 1;
  const fraction = share > 1 ? share / 100 : share;
  return Math.min(fraction, 1);
}

export function toPayout(externalId: string, data: JsonObject): Payout | null {
  const amount = toNumber(data.amount);
  if (amount === null || amount < 0) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    // The site's payout rows name no account.
    accountId: null,
    requestedAt: toIso(data.submittedAt),
    // "Submitted" is a request the firm has not decided yet.
    status: STATUSES[String(data.status)] ?? 'processing',
    listedAmount: amount,
    traderShare: traderShare(toNumber(data.share)),
  };
}
