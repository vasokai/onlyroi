import type { CollectContext } from '../../contract/collect-context';
import type { QueryParams } from '../../contract/firm-client';
import { arrayAt, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared';
import { API } from './meta';

export const PAGE_LIMIT = 50;
const MAX_PAGES = 100;

interface PageRequest {
  path: string;
  query?: QueryParams;
  step: string;
  /** Lists under `/position` answer `{ results, total }` bare; the others wrap it in `data`. */
  wrapped: boolean;
}

export async function eachPage(context: CollectContext, request: PageRequest, onPage: (rows: unknown[]) => void) {
  let seen = 0;
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = { ...request.query, page, limit: PAGE_LIMIT };
    const body = objectAt(await context.client.getJson(API + request.path, query), request.step);
    const list = request.wrapped ? objectAt(body.data, request.step) : body;
    const rows = arrayAt(list, 'results', request.step);
    onPage(rows);
    seen += rows.length;
    if (rows.length < PAGE_LIMIT || seen >= (toNumber(list.total) ?? 0)) break;
  }
}
