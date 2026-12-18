import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toIso, toNumber, toText } from '..';
import { roundCents } from './money';

const priceOrNull = (value: JsonValue | undefined) => {
  const price = toNumber(value);
  return price === 0 ? null : price;
};

// `pnl` is the price move alone; swap and commissions summed with it match the account's `currentProfit`.
function netResult(data: JsonObject): number {
  return roundCents((toNumber(data.pnl) ?? 0) + (toNumber(data.swap) ?? 0) + (toNumber(data.commissions) ?? 0));
}

export function toTrade(firm: string, externalId: string, data: JsonObject): Trade | null {
  const openedAt = toIso(data.openTime);
  const closedAt = toIso(data.closeTime);
  const login = toText(data.login);
  const ticket = toText(data.ticket);
  if (!openedAt || !closedAt || !login || !ticket) return null;
  return {
    id: entityId(firm, externalId),
    firm,
    accountId: entityId(firm, login),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: data.side === 'SELL' ? 'sell' : 'buy',
    quantity: toNumber(data.lots) ?? 0,
    openedAt,
    openPrice: toNumber(data.openPrice),
    closedAt,
    closePrice: toNumber(data.closePrice),
    stopLoss: priceOrNull(data.sl),
    takeProfit: priceOrNull(data.tp),
    pnl: netResult(data),
  };
}
