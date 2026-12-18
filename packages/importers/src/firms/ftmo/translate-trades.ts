import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { normalizeSymbol, toNumber, toText } from '../../shared';
import { ftmoMeta } from './meta';

const FIRM = ftmoMeta.slug;
const HAS_ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/;

// `closedAt` carries no zone. It is the trading server's clock, read here as UTC,
// so every trade may sit a few hours off until the server's offset is known.
function closeTime(value: unknown): number {
  if (typeof value !== 'string' || value === '') return Number.NaN;
  return Date.parse(HAS_ZONE.test(value) ? value : `${value}Z`);
}

// The journal lists no prices or stops: only when a trade closed, how long it ran and what it made.
export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const closed = closeTime(data.closedAt);
  const login = toText(data.login);
  const ticket = toText(data.ticket);
  if (!Number.isFinite(closed) || !login || !ticket) return null;
  const seconds = Math.max(toNumber(data.duration) ?? 0, 0);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, login),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: data.orderType === 'sell' ? 'sell' : 'buy',
    quantity: toNumber(data.volume) ?? 0,
    openedAt: new Date(closed - seconds * 1000).toISOString(),
    openPrice: null,
    closedAt: new Date(closed).toISOString(),
    closePrice: null,
    stopLoss: null,
    takeProfit: null,
    pnl: toNumber(data.netProfit) ?? 0,
  };
}
