import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toText } from '../../shared';
import { anyDateIso } from './dates';
import { fundednextMeta } from './meta';

const FIRM = fundednextMeta.slug;

// "Disbursed" is the one status seen on a real row; the rest are guessed from the firm's own wording.
const APPROVED: readonly string[] = ['disbursed', 'approved', 'paid', 'completed'];
const REJECTED: readonly string[] = ['rejected', 'declined', 'cancelled', 'canceled', 'failed'];

function payoutStatus(raw: string | null): PayoutStatus {
  const status = (raw ?? '').toLowerCase();
  if (APPROVED.includes(status)) return 'approved';
  return REJECTED.includes(status) ? 'rejected' : 'processing';
}

function disbursedTotal(externalId: string, data: JsonObject): Payout {
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: null,
    requestedAt: null,
    status: 'approved',
    listedAmount: Math.max(toNumber(data.total) ?? 0, 0),
    traderShare: 1,
  };
}

export function toPayout(externalId: string, data: JsonObject): Payout {
  if (data.aggregate === true) return disbursedTotal(externalId, data);
  const login = toText(data.login);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: login ? entityId(FIRM, login) : null,
    requestedAt: anyDateIso(data.requested_at),
    status: payoutStatus(toText(data.status)),
    // What was sent, where the firm says; it can be less than what was asked for.
    listedAmount: Math.max(toNumber(data.disbursement_amount) ?? toNumber(data.amount) ?? 0, 0),
    traderShare: 1,
  };
}

/** The stats total only stands in while no row is known: beside real rows it would count the money twice. */
export function toPayouts(records: readonly { externalId: string; data: JsonObject }[]): Payout[] {
  const rows = records.filter((record) => record.data.aggregate !== true);
  return (rows.length > 0 ? rows : records).map((record) => toPayout(record.externalId, record.data));
}
