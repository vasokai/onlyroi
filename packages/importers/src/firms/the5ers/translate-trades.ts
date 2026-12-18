import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject, JsonValue } from '../../contract/json';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { the5ersMeta } from './meta';
import { roundCents } from './money';

const FIRM = the5ersMeta.slug;

const priceOrNull = (value: JsonValue | undefined) => {
  const price = toNumber(value);
  return price === 0 ? null : price;
};

// `side` can also be "Correction": a balance adjustment the firm lists among positions, not a trade.
export function toTrade(externalId: string, data: JsonObject): Trade | null {
  const openedAt = toIso(data.openDate);
  const closedAt = toIso(data.closeDate);
  const account = toText(data.tsAccountId);
  const ticket = toText(data.externalId);
  const pnl = toNumber(data.profitAndLoss);
  if (!openedAt || !closedAt || !account || !ticket || pnl === null) return null;
  if (data.side !== 'Buy' && data.side !== 'Sell') return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, account),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: data.side === 'Sell' ? 'sell' : 'buy',
    quantity: toNumber(data.volume) ?? 0,
    openedAt,
    openPrice: toNumber(data.entry),
    closedAt,
    closePrice: toNumber(data.exit),
    stopLoss: priceOrNull(data.sl),
    takeProfit: priceOrNull(data.tp),
    pnl: roundCents(pnl),
  };
}
