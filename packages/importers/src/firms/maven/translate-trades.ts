import { entityId, type Side, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { mavenMeta } from './meta';
import { roundCents } from './money';

const FIRM = mavenMeta.slug;

const priceOrNull = (value: JsonValue | undefined) => {
  const price = toNumber(value);
  return price === 0 ? null : price;
};

// A `direction` that is neither a buy nor a sell is not taken as a trade.
function sideOf(direction: JsonValue | undefined): Side | null {
  const text = String(direction ?? '').toLowerCase();
  if (text.startsWith('buy') || text === 'long') return 'buy';
  return text.startsWith('sell') || text === 'short' ? 'sell' : null;
}

/** Trade money is in dollars, unlike the rest: the dashboard prints `profit` as it comes. */
export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const openedAt = toIso(data.openTimestamp);
  const closedAt = toIso(data.closeTimestamp);
  const account = toText(data.traderAccountId);
  const ticket = toText(data.tradeId) ?? toText(data.id);
  const pnl = toNumber(data.netProfit) ?? toNumber(data.profit);
  const side = sideOf(data.direction);
  if (!openedAt || !closedAt || !account || !ticket || pnl === null || side === null) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, account),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side,
    quantity: toNumber(data.lots) ?? toNumber(data.volume) ?? 0,
    openedAt,
    openPrice: toNumber(data.entryPrice),
    closedAt,
    closePrice: toNumber(data.closePrice),
    stopLoss: priceOrNull(data.stopLoss),
    takeProfit: priceOrNull(data.takeProfit),
    pnl: roundCents(pnl),
  };
}
