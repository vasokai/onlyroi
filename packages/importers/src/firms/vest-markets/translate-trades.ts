import { entityId, type Trade } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { FIRM } from './meta';

function netPnl(pnl: number, fee: number, funding: number): number {
  return Math.round((pnl - fee + funding) * 100) / 100;
}

export function toTrade({ externalId, data }: RawRecord): Trade | null {
  const openedAt = toIso(data.openDate);
  const closedAt = toIso(data.closeDate);
  const account = toText(data.account_id);
  const ticket = toText(data.positionId);
  if (!openedAt || !closedAt || !account || !ticket) return null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    accountId: entityId(FIRM, account),
    ticket,
    symbol: normalizeSymbol(String(data.symbol ?? '')),
    side: data.side === 'short' ? 'sell' : 'buy',
    quantity: toNumber(data.quantity) ?? 0,
    openedAt,
    openPrice: toNumber(data.openPrice),
    closedAt,
    closePrice: toNumber(data.closePrice),
    stopLoss: null,
    takeProfit: null,
    // `pnl` is the price move alone; `fee` is a positive cost and `funding` is signed, positive when received.
    pnl: netPnl(toNumber(data.pnl) ?? 0, toNumber(data.fee) ?? 0, toNumber(data.funding) ?? 0),
  };
}
