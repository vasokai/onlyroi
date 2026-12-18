import type { CollectContext } from '../../contract/collect-context';
import { UnexpectedResponseError } from '../../contract/errors';
import type { FirmCollector } from '../../contract/importer';
import type { JsonObject, JsonValue } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, arrayOf, idOf, objectAt } from '../../runtime/shape';
import { identifyFrom } from '../../shared/identify';
import { paysOut, statusOf } from './account-data';
import { ACCOUNT_FIELDS, FUNDED_LINK, PAYOUT_FIELDS, PURCHASE_FIELDS, TRADE_FIELDS } from './fields';
import { QUERIES, myfundedperpsMeta } from './meta';

const MAX_PAGES = 200;
export const PAGE_SIZE = 100;

async function listPages(context: CollectContext, path: string, args: JsonObject, step: string) {
  const rows: unknown[] = [];
  let cursor: string | null = null;
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const paginationOpts = { cursor, numItems: PAGE_SIZE };
    const body = objectAt(await context.client.convexQuery(path, { ...args, paginationOpts }), step);
    rows.push(...arrayAt(body, 'page', step));
    if (body.isDone === true) break;
    if (typeof body.continueCursor !== 'string') throw new UnexpectedResponseError(step);
    cursor = body.continueCursor;
  }
  return rows;
}

function uniqueBy(rows: readonly unknown[], key: string, step: string): unknown[] {
  return [...new Map(rows.map((row) => [idOf(row, key, step), row])).values()];
}

async function collectTrades(context: CollectContext, accountId: string) {
  const rows = await listPages(context, QUERIES.trades, { accountId }, 'trades');
  for (const row of uniqueBy(rows, '_id', 'trades')) {
    identifyFrom(context, objectAt(row, 'trades').userId);
    context.emit({
      kind: 'trade',
      externalId: idOf(row, '_id', 'trades'),
      data: { ...pickFields(row, TRADE_FIELDS), accountId },
    });
  }
}

function payoutsIn(body: unknown): unknown[] {
  return body === null ? [] : arrayAt(body, 'payouts', 'payouts');
}

async function collectPayouts(context: CollectContext, accountId: string) {
  const rows = payoutsIn(await context.client.convexQuery(QUERIES.payouts, { accountId }));
  for (const row of rows) {
    context.emit({
      kind: 'payout',
      externalId: idOf(row, '_id', 'payouts'),
      data: { ...pickFields(row, PAYOUT_FIELDS), accountId },
    });
  }
}

// The account list carries only balances; status, stage and size come from the dashboard's own query.
async function accountData(context: CollectContext, accountId: string): Promise<JsonObject> {
  const core = objectAt(await context.client.convexQuery(QUERIES.account, { accountId }), 'account');
  return {
    ...pickFields(objectAt(core.account, 'account'), ACCOUNT_FIELDS),
    fundedAccountId: pickFields(core, [FUNDED_LINK])[FUNDED_LINK] ?? null,
  };
}

async function collectAccount(context: CollectContext, row: unknown) {
  const accountId = idOf(row, '_id', 'accounts');
  if (context.isSettled(accountId)) return;
  const data = await accountData(context, accountId);
  context.emit({ kind: 'account', externalId: accountId, data });
  await collectTrades(context, accountId);
  if (paysOut(data)) await collectPayouts(context, accountId);
  if (statusOf(data) !== 'active') context.settle(accountId);
}

function accountNumbers(row: unknown): JsonValue[] {
  const purchase = objectAt(row, 'purchases');
  const linked = [purchase.account, ...(Array.isArray(purchase.accounts) ? purchase.accounts : [])];
  const numbers = linked.flatMap((item) => pickFields(item, ['accountNumber']).accountNumber ?? []);
  return [...new Set(numbers.filter((value) => typeof value === 'string'))];
}

async function collectPurchases(context: CollectContext) {
  for (const row of await listPages(context, QUERIES.purchases, {}, 'purchases')) {
    context.emit({
      kind: 'order',
      externalId: idOf(row, 'orderNumber', 'purchases'),
      data: { ...pickFields(row, PURCHASE_FIELDS), accountNumbers: accountNumbers(row) },
    });
  }
}

async function collect(context: CollectContext) {
  const listed = arrayOf(await context.client.convexQuery(QUERIES.accounts, {}), 'accounts');
  const accounts = uniqueBy(listed, '_id', 'accounts');

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, myfundedperpsMeta.pace.concurrency, async (row) => {
    await collectAccount(context, row);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  context.progress({ step: 'purchases', done: 0, total: null });
  await collectPurchases(context);
}

export const myfundedperpsCollector: FirmCollector = { meta: myfundedperpsMeta, collect };
