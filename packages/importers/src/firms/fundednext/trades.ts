import { entityId, type Side, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toNumber, toText } from '../../shared';
import { unixSecondsIso } from './dates';
import { fundednextMeta } from './meta';

const FIRM = fundednextMeta.slug;

function sideOf(data: JsonObject): Side {
  const label = toText(data.type_str)?.toLowerCase();
  if (label === 'buy' || label === 'sell') return label;
  return toNumber(data.type) === 1 ? 'sell' : 'buy';
}

// MT5 reports an unset stop or target as 0.
function levelOf(value: JsonValue | undefined): number | null {
  const level = toNumber(value);
  return level === 0 ? null : level;
}

function netResult(data: JsonObject): number {
  const total = (toNumber(data.profit) ?? 0) + (toNumber(data.swap) ?? 0) + (toNumber(data.commission) ?? 0);
  return Math.round(total * 100) / 100;
}

export function toTrade(externalId: string, data: JsonObject): Trade | null {
  // Open and close times are MT5 server wall-clock encoded as if UTC; they are kept as given.
  const openedAt = unixSecondsIso(data.open_time);
  const closedAt = unixSecondsIso(data.close_time);
  const login = toText(data.login);
  const ticket = toText(data.ticket);
  const symbol = toText(data.symbol);
  if (!openedAt || !closedAt || !login || !ticket || !symbol) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, login),
    ticket,
    symbol: normalizeSymbol(symbol),
    side: sideOf(data),
    quantity: Math.max(toNumber(data.lots) ?? 0, 0),
    openedAt,
    openPrice: toNumber(data.open_price),
    closedAt,
    closePrice: toNumber(data.close_price),
    stopLoss: levelOf(data.sl),
    takeProfit: levelOf(data.tp),
    pnl: netResult(data),
  };
}
