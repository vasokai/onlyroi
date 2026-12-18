import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toNumber, toText } from '../../shared';
import { toUtcIso } from './dates';
import { e8marketsMeta } from './meta';

const FIRM = e8marketsMeta.slug;
const SELL = 1;

const roundCents = (value: number) => Math.round(value * 100) / 100;

const priceOrNull = (value: JsonValue | undefined) => {
  const price = toNumber(value);
  return price === 0 ? null : price;
};

// Read the MetaTrader way: type 0 buys, 1 sells, and `profit` is the
// price move alone, with swap and commission charged beside it.
function netResult(data: JsonObject): number {
  return roundCents((toNumber(data.profit) ?? 0) + (toNumber(data.swap) ?? 0) + (toNumber(data.commission) ?? 0));
}

export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const openedAt = toUtcIso(data.open_datetime);
  const closedAt = toUtcIso(data.close_datetime);
  const accountNumber = toText(data.account_id);
  const ticket = toText(data.trade_id);
  const symbol = toText(data.symbol);
  if (!openedAt || !closedAt || !accountNumber || !ticket || !symbol) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, accountNumber),
    ticket,
    symbol: normalizeSymbol(symbol),
    side: toNumber(data.type) === SELL ? 'sell' : 'buy',
    quantity: toNumber(data.volume) ?? 0,
    openedAt,
    openPrice: toNumber(data.open_price),
    closedAt,
    closePrice: toNumber(data.close_price),
    stopLoss: priceOrNull(data.stop_loss),
    takeProfit: priceOrNull(data.take_profit),
    pnl: netResult(data),
  };
}
