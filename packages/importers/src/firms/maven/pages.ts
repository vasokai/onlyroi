import type { CollectContext } from '../../contract/collect-context';
import type { QueryParams } from '../../contract/firm-client';
import { arrayAt, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared';
import { ORIGIN } from './meta';

export const PAGE_SIZE = 100;
const MAX_PAGES = 200;

interface PageRequest {
  path: string;
  query?: QueryParams;
  step: string;
  /** The key the rows sit under: `data` for most lists, `logins` for the account list. */
  rows: string;
}

/** Every list here answers `{ <rows>, page, pageSize, totalRows, totalPages }`. */
export async function eachPage(context: CollectContext, request: PageRequest, onPage: (rows: unknown[]) => void) {
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const query = { ...request.query, page, pageSize: PAGE_SIZE };
    const body = objectAt(await context.client.getJson(ORIGIN + request.path, query), request.step);
    const rows = arrayAt(body, request.rows, request.step);
    onPage(rows);
    if (rows.length === 0 || page >= (toNumber(body.totalPages) ?? 0)) break;
  }
}
