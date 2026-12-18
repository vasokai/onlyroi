import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toText } from '../../shared';
import { toUtcIso } from './dates';
import { e8marketsMeta } from './meta';

const FIRM = e8marketsMeta.slug;
const DEFAULT_SHARE = 0.8;

function statusOf(data: JsonObject): PayoutStatus {
  if (data.completed === true) return 'approved';
  const declined = data.decline_reason;
  return declined !== null && declined !== undefined && declined !== '' ? 'rejected' : 'processing';
}

// `profit_share` was only seen as a number: above 1 it is read as a percentage, otherwise as a fraction.
function shareOf(data: JsonObject): number {
  const share = toNumber(data.profit_share);
  if (share === null || share <= 0 || share > 100) return DEFAULT_SHARE;
  return share > 1 ? share / 100 : share;
}

// `amount` is the money sent to the trader, so it counts in full. Only when it is
// missing is `requested_amount` used, as the profit withdrawn, with the trader's share applied.
function valueOf(data: JsonObject): Pick<Payout, 'listedAmount' | 'traderShare'> | null {
  const sent = toNumber(data.amount);
  if (sent !== null && sent >= 0) return { listedAmount: sent, traderShare: 1 };
  const requested = toNumber(data.requested_amount);
  return requested !== null && requested >= 0 ? { listedAmount: requested, traderShare: shareOf(data) } : null;
}

export function toPayout(externalId: string, data: JsonObject): Payout | null {
  const value = valueOf(data);
  if (!value) return null;
  const accountNumber = toText(data['account.account_id']);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: accountNumber ? entityId(FIRM, accountNumber) : null,
    requestedAt: toUtcIso(data.withdrawal_datetime) ?? toUtcIso(data.created_at),
    status: statusOf(data),
    ...value,
  };
}
