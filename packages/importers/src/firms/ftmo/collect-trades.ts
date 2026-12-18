import type { CollectContext } from '../../contract/collect-context';
import { UnexpectedResponseError } from '../../contract/errors';
import type { JsonObject } from '../../contract/json';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared';
import { TRADE_FIELDS } from './fields';
import { API } from './meta';

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function tradedDays(metrix: JsonObject): string[] {
  const summary = Array.isArray(metrix.dailySummary) ? metrix.dailySummary : [];
  return summary.flatMap((entry) => {
    const day = objectAt(entry, 'trades');
    if ((toNumber(day.tradesCount) ?? 0) <= 0) return [];
    if (typeof day.date !== 'string' || !DAY.test(day.date)) throw new UnexpectedResponseError('trades');
    return [day.date];
  });
}

// The journal is served one day at a time; without a date the same address answers 404.
export async function collectTrades(context: CollectContext, login: string, metrix: JsonObject) {
  for (const day of tradedDays(metrix)) {
    const body = await context.client.getJson(`${API}/api/v1/trading-journal/${login}/calendar/${day}`);
    for (const row of arrayAt(body, 'trades', 'trades')) {
      context.emit({
        kind: 'trade',
        externalId: `${login}:${idOf(row, 'ticket', 'trades')}`,
        data: { ...pickFields(row, TRADE_FIELDS), login },
      });
    }
  }
}
