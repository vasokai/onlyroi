import type { CollectContext } from '../../contract/collect-context';
import type { QueryParams } from '../../contract/firm-client';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { TRADE_FIELDS } from './fields';
import { ORIGIN } from './meta';

const PAGE_SIZE = 100;
export const MAX_PAGES = 200;

const FIRST_PAGE: QueryParams = { sortBy: 'closeTime', sortDir: 'desc', limit: PAGE_SIZE };

export async function collectTrades(context: CollectContext) {
  let cursor: string | null = null;
  let done = 0;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const query: QueryParams = cursor === null ? FIRST_PAGE : { ...FIRST_PAGE, cursor };
    const body = objectAt(await context.client.getJson(`${ORIGIN}/api/journal/trades`, query), 'trades');
    for (const row of arrayAt(body, 'trades', 'trades')) {
      const accountNr = idOf(row, 'accountNr', 'trades');
      context.emit({
        kind: 'trade',
        externalId: `${accountNr}:${idOf(row, 'id', 'trades')}`,
        data: pickFields(row, TRADE_FIELDS),
      });
      done += 1;
    }
    context.progress({ step: 'trades', done, total: null });
    const next: unknown = body.nextCursor;
    if (typeof next !== 'string' || next === '' || next === cursor) return;
    cursor = next;
  }
}
