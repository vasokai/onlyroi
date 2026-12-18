import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toText } from '../../shared/values';
import { FIRM } from './meta';
import { lookup, utcIso } from './values';

const STATUSES: Record<string, PayoutStatus> = { Approved: 'approved', Rejected: 'rejected' };

export function toPayout(externalId: string, data: JsonObject): Payout {
  const login = toText(data.login_id);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: login ? entityId(FIRM, login) : null,
    requestedAt: utcIso(data.requested_on),
    status: lookup(STATUSES, data.status) ?? 'processing',
    // `amount` is what reached the trader: the Approved rows sum to the dashboard's lifetime payouts.
    listedAmount: toNumber(data.amount) ?? 0,
    traderShare: 1,
  };
}
