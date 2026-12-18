import type { CollectContext } from '../../contract/collect-context';
import type { QueryParams } from '../../contract/firm-client';
import type { JsonObject } from '../../contract/json';
import { arrayAt, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared/values';
import { API } from './meta';

export const PAGE_SIZE = 100;
export const MAX_PAGES = 50;

interface PageRequest {
  url: string;
  query?: QueryParams;
}

function envelopeOf(body: unknown, key: string | null, step: string): JsonObject {
  const root = objectAt(body, step);
  return key === null ? root : objectAt(root[key], step);
}

function isLastPage(envelope: JsonObject, received: number, page: number): boolean {
  if (envelope.next === null || received < PAGE_SIZE) return true;
  const count = toNumber(envelope.count);
  return count !== null && page * PAGE_SIZE >= count;
}

// `next` was always null in the recorded session, so its format is unknown: a URL on the API
// is followed, anything else falls back to counting pages.
function nextRequest(envelope: JsonObject, path: string, query: QueryParams, page: number): PageRequest {
  const next = envelope.next;
  if (typeof next === 'string' && next.startsWith(`${API}/`)) return { url: next };
  return { url: API + path, query: { ...query, page: page + 1, page_size: PAGE_SIZE } };
}

export async function listAll(
  context: CollectContext,
  path: string,
  query: QueryParams,
  envelopeKey: string | null,
  step: string,
): Promise<unknown[]> {
  const rows: unknown[] = [];
  let request: PageRequest = { url: API + path, query: { ...query, page: 1, page_size: PAGE_SIZE } };
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const envelope = envelopeOf(await context.client.getJson(request.url, request.query), envelopeKey, step);
    const results = arrayAt(envelope, 'results', step);
    rows.push(...results);
    if (isLastPage(envelope, results.length, page)) break;
    request = nextRequest(envelope, path, query, page);
  }
  return rows;
}
