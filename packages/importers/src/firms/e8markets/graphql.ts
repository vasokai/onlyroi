import type { CollectContext } from '../../contract/collect-context';
import { SessionExpiredError, UnexpectedResponseError } from '../../contract/errors';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { arrayAt, objectAt } from '../../runtime/shape';
import { toNumber } from '../../shared';
import { GRAPHQL } from './meta';
import type { Operation } from './queries';

export const PAGE_SIZE = 50;
export const MAX_PAGES = 200;

export interface ListVariables {
  filter: JsonObject;
  sort: { column: string; desc: boolean }[];
}

// A signed-out answer comes back in `errors`, with status 200.
const SIGNED_OUT = /unauth|not authenticated|forbidden|jwt|token/i;

function failOnErrors(body: JsonObject, step: string) {
  if (!Array.isArray(body.errors) || body.errors.length === 0) return;
  const text = JSON.stringify(body.errors);
  throw SIGNED_OUT.test(text) ? new SessionExpiredError() : new UnexpectedResponseError(step);
}

/** Replays one of the dashboard's own list queries, page by page, until `totalRows` is reached. */
export async function eachNode(
  context: CollectContext,
  operation: Operation,
  variables: ListVariables,
  onNode: (node: unknown) => void,
) {
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const start = page * PAGE_SIZE;
    const body = objectAt(
      await context.client.readByPost(GRAPHQL, {
        operationName: operation.name,
        query: operation.query,
        variables: { ...variables, pagination: { limit: PAGE_SIZE, start } },
      }),
      operation.step,
    );
    failOnErrors(body, operation.step);
    const root = objectAt(objectAt(body.data, operation.step)[operation.root], operation.step);
    const nodes = arrayAt(root, 'nodes', operation.step);
    nodes.forEach(onNode);
    const total = isJsonObject(root) ? toNumber(root.totalRows) : null;
    if (nodes.length === 0 || total === null || start + nodes.length >= total) return;
  }
}
