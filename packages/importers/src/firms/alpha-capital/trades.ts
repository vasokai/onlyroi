import { entityId, type Side, type Trade } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { normalizeSymbol } from '../../shared/symbol';
import { toNumber, toText } from '../../shared/values';
import { FIRM } from './meta';
import { lookup, positiveOrNull, utcIso } from './values';

const SIDES: Record<string, Side> = { Buy: 'buy', Sell: 'sell' };

export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const closedAt = utcIso(data.close_time_utc);
  const login = toText(data.login);
  const ticket = toText(data.position_id);
  const side = lookup(SIDES, data.side);
  if (!closedAt || !login || !ticket || !side) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, login),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side,
    quantity: toNumber(data.volume) ?? 0,
    // A few recorded rows had an empty open time and an open price of 0.
    openedAt: utcIso(data.open_time_utc) ?? closedAt,
    openPrice: positiveOrNull(data.open_price),
    closedAt,
    closePrice: positiveOrNull(data.close_price),
    stopLoss: positiveOrNull(data.stop_loss),
    takeProfit: positiveOrNull(data.take_profit),
    pnl: Math.round((toNumber(data.net_profit) ?? 0) * 100) / 100,
  };
}

export function lastCloseByAccount(trades: readonly Trade[]): Map<string, string> {
  const last = new Map<string, string>();
  for (const trade of trades) {
    const current = last.get(trade.accountId);
    if (!current || trade.closedAt > current) last.set(trade.accountId, trade.closedAt);
  }
  return last;
}
