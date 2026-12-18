import { entityId, type Payout, type PayoutStatus, type Trade } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { myfundedperpsMeta } from './meta';

const FIRM = myfundedperpsMeta.slug;
const REJECTED_PAYOUTS: readonly string[] = ['rejected', 'cancelled', 'canceled', 'failed', 'declined'];

const round2 = (value: number) => Math.round(value * 100) / 100;

// `realizedPnl` is gross: fees are positive and funding is signed.
function netPnl(data: JsonObject): number {
  return round2((toNumber(data.realizedPnl) ?? 0) - (toNumber(data.fees) ?? 0) + (toNumber(data.funding) ?? 0));
}

export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const openedAt = toIso(data.openedAt);
  const closedAt = toIso(data.closedAt);
  const accountId = toText(data.accountId);
  if (!openedAt || !closedAt || !accountId) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, accountId),
    ticket: externalId,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: data.side === 'short' ? 'sell' : 'buy',
    quantity: toNumber(data.size) ?? 0,
    openedAt,
    openPrice: toNumber(data.entryPrice),
    closedAt,
    closePrice: toNumber(data.exitPrice),
    stopLoss: null,
    takeProfit: null,
    pnl: netPnl(data),
  };
}

function payoutStatus(raw: string): PayoutStatus {
  if (raw === 'paid') return 'approved';
  return REJECTED_PAYOUTS.includes(raw) ? 'rejected' : 'processing';
}

// `amount` = `grossDebit` × split, so the gross figure and the split are kept apart when both exist.
function payoutValue(data: JsonObject): Pick<Payout, 'listedAmount' | 'traderShare'> {
  const gross = toNumber(data.grossDebit);
  const split = toNumber(data.profitSplitPct);
  if (gross !== null && split !== null && split >= 0 && split <= 100) {
    return { listedAmount: Math.max(0, gross), traderShare: split / 100 };
  }
  return { listedAmount: Math.max(0, toNumber(data.amount) ?? 0), traderShare: 1 };
}

export function toPayout(externalId: string, data: JsonObject): Payout {
  const accountId = toText(data.accountId);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: accountId ? entityId(FIRM, accountId) : null,
    requestedAt: toIso(data.requestedAt),
    status: payoutStatus(String(data.status)),
    ...payoutValue(data),
  };
}
