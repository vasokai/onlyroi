import type { CollectContext } from '../../contract/collect-context';
import { FirmRequestError } from '../../contract/errors';
import type { QueryParams } from '../../contract/firm-client';
import type { JsonObject } from '../../contract/json';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { toNumber, toText } from '../../shared';
import { API } from './meta';

export const PAGE_LIMIT = 100;
export const MAX_PAGES = 50;
const ABSENT_STATUSES: readonly number[] = [400, 404];

export async function orAbsent(request: Promise<unknown>, fallback: unknown): Promise<unknown> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof FirmRequestError && ABSENT_STATUSES.includes(error.status)) return fallback;
    throw error;
  }
}

function nextCursor(body: JsonObject): string | null {
  return typeof body.next === 'number' ? String(body.next) : toText(body.next);
}

export async function listByCursor(
  context: CollectContext,
  path: string,
  query: QueryParams,
  key: string,
  step: string,
): Promise<unknown[]> {
  const rows = new Map<string, unknown>();
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const body = objectAt(await context.client.getJson(API + path, cursor ? { ...query, cursor } : query), step);
    const before = rows.size;
    for (const row of arrayAt(body, key, step)) rows.set(idOf(row, 'id', step), row);
    cursor = nextCursor(body);
    const total = toNumber(body.total);
    // The cursor parameter name was never observed; a server that ignores it repeats the first page.
    if (!cursor || rows.size === before || (total !== null && rows.size >= total)) break;
  }
  return [...rows.values()];
}
