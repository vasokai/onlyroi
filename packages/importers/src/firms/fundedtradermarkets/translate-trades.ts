import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { fundedTraderMarketsMeta } from './meta';

const FIRM = fundedTraderMarketsMeta.slug;

const priceOrNull = (value: JsonValue | undefined) => {
  const price = toNumber(value);
  return price === 0 ? null : price;
};

export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const openedAt = toIso(data.openTime);
  const closedAt = toIso(data.closeTime);
  const accountNr = toText(data.accountNr);
  const ticket = toText(data.id);
  if (!openedAt || !closedAt || !accountNr || !ticket) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, accountNr),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: String(data.side).toLowerCase() === 'sell' ? 'sell' : 'buy',
    quantity: toNumber(data.lots) ?? 0,
    openedAt,
    openPrice: toNumber(data.openPrice),
    closedAt,
    closePrice: toNumber(data.closePrice),
    stopLoss: priceOrNull(data.sl),
    takeProfit: priceOrNull(data.tp),
    pnl: toNumber(data.pnl) ?? 0,
  };
}
