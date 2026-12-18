import type { CollectContext } from '../../contract/collect-context';
import type { QueryParams } from '../../contract/firm-client';
import type { JsonObject } from '../../contract/json';
import { arrayAt, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared';
import { API } from './meta';

export const MAX_PAGES = 100;

export interface PageRequest {
  path: string;
  query: QueryParams;
  /** Keys leading to the paginator, or a function for an endpoint that nests it differently per request. */
  pager: readonly string[] | ((body: JsonObject) => JsonObject);
  step: string;
}

function pagerOf(body: JsonObject, pager: PageRequest['pager'], step: string): JsonObject {
  if (typeof pager === 'function') return pager(body);
  return pager.reduce<JsonObject>((node, key) => objectAt(node[key], step), body);
}

// Every list is a Laravel paginator, nested at a different depth per endpoint.
export async function eachPage(
  context: CollectContext,
  request: PageRequest,
  onPage: (rows: unknown[], body: JsonObject) => void,
) {
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const body = objectAt(await context.client.getJson(API + request.path, { ...request.query, page }), request.step);
    const pager = pagerOf(body, request.pager, request.step);
    const rows = arrayAt(pager, 'data', request.step);
    onPage(rows, body);
    if (rows.length === 0 || page >= (toNumber(pager.last_page) ?? 1)) break;
  }
}
