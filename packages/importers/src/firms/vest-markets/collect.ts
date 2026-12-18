import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject, type JsonObject, type JsonValue } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { identifyFrom, toText } from '../../shared';
import { listPriceOf, listPrices, type ListPrices } from './catalog';
import { ACCOUNT_FIELDS, ACCOUNT_LISTS, PAYOUT_FIELDS, POSITION_FIELDS, type AccountList } from './fields';
import { API, vestMarketsMeta } from './meta';
import { listByCursor, MAX_PAGES, orAbsent, PAGE_LIMIT } from './requests';

interface ListedAccount {
  row: JsonObject;
  list: AccountList;
}

function activeRows(body: unknown): unknown[] {
  if (Array.isArray(body)) return body;
  const object = objectAt(body, 'active accounts');
  return arrayAt(object, Array.isArray(object.items) ? 'items' : 'accounts', 'active accounts');
}

async function listAccounts(context: CollectContext): Promise<ListedAccount[]> {
  // Any status but `failed` is refused with 400; with none, the history lists every finished account.
  const history = await listByCursor(context, '/v3/capital/accounts/history', { limit: 50 }, 'accounts', 'accounts');
  const active = activeRows(await orAbsent(context.client.getJson(`${API}/v3/capital/accounts/active`), []));
  const byId = new Map<string, ListedAccount>();
  const add = (rows: readonly unknown[], list: AccountList) => {
    for (const row of rows) {
      const id = idOf(row, 'id', 'accounts');
      if (!byId.has(id)) byId.set(id, { row: objectAt(row, 'accounts'), list });
    }
  };
  add(history, ACCOUNT_LISTS.history);
  add(active, ACCOUNT_LISTS.active);
  return [...byId.values()];
}

// The trader's id is only on a position's orders; the position itself names the account.
function orderUser(position: unknown): JsonValue | undefined {
  const orders = objectAt(position, 'positions').orders;
  const first: unknown = Array.isArray(orders) ? orders[0] : undefined;
  return isJsonObject(first) ? first.user_id : undefined;
}

async function collectPositions(context: CollectContext, accountId: string) {
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const query = { account_id: accountId, limit: PAGE_LIMIT, offset: page * PAGE_LIMIT };
    const body = objectAt(await context.client.getJson(`${API}/v3/positions`, query), 'positions');
    const rows = arrayAt(body, 'positions', 'positions');
    for (const row of rows) {
      identifyFrom(context, orderUser(row));
      context.emit({
        kind: 'trade',
        externalId: `${accountId}:${idOf(row, 'positionId', 'positions')}`,
        data: { ...pickFields(row, POSITION_FIELDS), account_id: accountId },
      });
    }
    if (rows.length === 0 || (page + 1) * PAGE_LIMIT >= Number(body.total ?? 0)) break;
  }
}

async function collectAccount(context: CollectContext, { row, list }: ListedAccount, prices: ListPrices) {
  const id = idOf(row, 'id', 'accounts');
  if (context.isSettled(id)) return;
  context.emit({
    kind: 'account',
    externalId: id,
    data: {
      ...pickFields(row, ACCOUNT_FIELDS),
      list,
      paid: toText(row.payment_id) !== null,
      list_price: listPriceOf(row, prices),
    },
  });
  await collectPositions(context, id);
  if (list === ACCOUNT_LISTS.history) context.settle(id);
}

async function collect(context: CollectContext) {
  context.progress({ step: 'catalog', done: 0, total: null });
  const prices = await listPrices(context);
  const accounts = await listAccounts(context);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, vestMarketsMeta.pace.concurrency, async (account) => {
    await collectAccount(context, account, prices);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  context.progress({ step: 'payouts', done: 0, total: null });
  const payoutQuery = { sort_by: 'created_at', sort_dir: 'desc', limit: PAGE_LIMIT };
  for (const row of await listByCursor(context, '/v3/history/payouts', payoutQuery, 'items', 'payouts')) {
    context.emit({ kind: 'payout', externalId: idOf(row, 'id', 'payouts'), data: pickFields(row, PAYOUT_FIELDS) });
  }
}

export const vestMarketsCollector: FirmCollector = { meta: vestMarketsMeta, collect };
