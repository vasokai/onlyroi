import type { CollectContext } from '../../contract/collect-context';
import { FirmRequestError } from '../../contract/errors';
import type { FirmCollector } from '../../contract/importer';
import type { JsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { collectTrades } from './collect-trades';
import { ACCOUNT_FIELDS, FINAL_STATUS, METRIX_FIELDS, ORDER_FIELDS, SKIPPED_ACCOUNT_TYPES } from './fields';
import { API, ftmoMeta } from './meta';

async function listAccounts(context: CollectContext): Promise<JsonObject[]> {
  const body = await context.client.getJson(`${API}/api/v1/account/overview`);
  return arrayAt(body, 'accountOverviewItems', 'accounts')
    .map((row) => objectAt(row, 'accounts'))
    .filter((row) => !SKIPPED_ACCOUNT_TYPES.includes(String(row.type)));
}

// An account without its analysis page still counts, with what the overview says about it.
async function readMetrix(context: CollectContext, login: string): Promise<JsonObject | null> {
  try {
    return objectAt(await context.client.getJson(`${API}/api/v1/metrix/${login}`), 'accounts');
  } catch (error) {
    if (error instanceof FirmRequestError && error.status === 404) return null;
    throw error;
  }
}

async function collectAccount(context: CollectContext, row: JsonObject) {
  const login = idOf(row, 'login', 'accounts');
  if (context.isSettled(login)) return;
  const metrix = row.hasAccountAnalysis === true ? await readMetrix(context, login) : null;
  context.emit({
    kind: 'account',
    externalId: login,
    data: { ...pickFields(row, ACCOUNT_FIELDS), ...pickFields(metrix, METRIX_FIELDS) },
  });
  if (metrix) await collectTrades(context, login, metrix);
  if (row.status === FINAL_STATUS) context.settle(login);
}

async function collectOrders(context: CollectContext) {
  context.progress({ step: 'orders', done: 0, total: null });
  const body = await context.client.getJson(`${API}/api/v1/billings`);
  const rows = arrayAt(body, 'items', 'orders');
  for (const row of rows) {
    context.emit({
      kind: 'order',
      externalId: idOf(row, 'orderNumber', 'orders'),
      data: pickFields(row, ORDER_FIELDS),
    });
  }
  context.progress({ step: 'orders', done: rows.length, total: rows.length });
}

// Rewards are not read: `rewardInfo` was empty on every account seen, so its shape is unknown.
async function collect(context: CollectContext) {
  const accounts = await listAccounts(context);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, ftmoMeta.pace.concurrency, async (row) => {
    await collectAccount(context, row);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  await collectOrders(context);
}

export const ftmoCollector: FirmCollector = { meta: ftmoMeta, collect };
