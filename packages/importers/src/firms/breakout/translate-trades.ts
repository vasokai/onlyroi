import { entityId, type Trade } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { normalizeSymbol, toIso, toNumber, toText } from '../../shared';
import { plainCode } from './account-code';
import { FIRM } from './meta';

const CLOSED = 'closed';
const SELL = 'sell';
// Volumes are decimal text; a fully closed position can still differ by a rounding step.
const VOLUME_TOLERANCE = 1e-8;

const round2 = (value: number) => Math.round(value * 100) / 100;
const sum = (fills: readonly JsonObject[], field: string) =>
  fills.reduce((total, fill) => total + (toNumber(fill[field]) ?? 0), 0);

// `time` is unix seconds written as text.
function timeOf(fill: JsonObject): string | null {
  const seconds = toNumber(fill.time);
  return seconds === null ? null : toIso(seconds * 1000);
}

function lastTime(fills: readonly JsonObject[]): string | null {
  return fills.map(timeOf).reduce<string | null>((last, time) => (time && (!last || time > last) ? time : last), null);
}

function isClosed(open: JsonObject, closes: readonly JsonObject[]): boolean {
  if (closes.length === 0) return false;
  return open.position_status === CLOSED || sum(closes, 'volume') >= (toNumber(open.volume) ?? 0) - VOLUME_TOLERANCE;
}

function toTrade(open: JsonObject, closes: readonly JsonObject[]): Trade | null {
  const account = toText(open.account);
  const ticket = toText(open.transaction_id);
  const openedAt = timeOf(open);
  const closedAt = lastTime(closes);
  if (!account || !ticket || !openedAt || !closedAt || !isClosed(open, closes)) return null;
  const short = open.type === SELL;
  const closedVolume = sum(closes, 'volume');
  const move = sum(closes, 'cost') - (toNumber(open.cost) ?? 0);
  return {
    id: entityId(FIRM, `${plainCode(account)}:${ticket}`),
    firm: FIRM,
    accountId: entityId(FIRM, plainCode(account)),
    ticket,
    symbol: normalizeSymbol((toText(open.pair) ?? '').split('/')[0] ?? ''),
    side: short ? 'sell' : 'buy',
    quantity: toNumber(open.volume) ?? 0,
    openedAt,
    openPrice: toNumber(open.price),
    closedAt,
    closePrice: closedVolume > 0 ? sum(closes, 'cost') / closedVolume : null,
    stopLoss: null,
    takeProfit: null,
    // The firm gives no profit: it is the two costs apart, less the fee of every fill.
    pnl: round2((short ? -move : move) - sum([open, ...closes], 'fee')),
  };
}

const positionKey = (account: string | null, position: string | null) => `${account}:${position}`;

/** Breakout lists fills, not positions: a closing fill names the fill that opened its position. */
export function toTrades(records: readonly RawRecord[]): Trade[] {
  const closes = new Map<string, JsonObject[]>();
  const opens: JsonObject[] = [];
  for (const { data } of records) {
    const position = toText(data.position_transaction_id);
    if (!position) {
      opens.push(data);
      continue;
    }
    const key = positionKey(toText(data.account), position);
    closes.set(key, [...(closes.get(key) ?? []), data]);
  }
  return opens.flatMap(
    (open) => toTrade(open, closes.get(positionKey(toText(open.account), toText(open.transaction_id))) ?? []) ?? [],
  );
}
