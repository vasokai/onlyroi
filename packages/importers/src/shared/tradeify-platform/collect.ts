import type { CollectContext } from '../../contract/collect-context';
import { SessionExpiredError, UnexpectedResponseError } from '../../contract/errors';
import type { QueryParams } from '../../contract/firm-client';
import type { FirmMeta } from '../../contract/firm-meta';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, arrayOf, idOf, objectAt } from '../../runtime/shape';
import {
  ACCOUNT_LIST_FIELDS,
  ACCOUNT_STATS_FIELDS,
  FINAL_STATUSES,
  ORDER_FIELDS,
  PAYOUT_FIELDS,
  TRADE_FIELDS,
  USER_ID_PATHS,
} from './fields';

const MONGO_ID = /^[a-f0-9]{24}$/i;

export interface PlatformSite {
  meta: FirmMeta;
  api: string;
  /** Each firm's dashboard loads its account list from its own address. */
  accountList: { path: string; query?: QueryParams };
}

async function listAccounts(context: CollectContext, { api, accountList }: PlatformSite) {
  const body = await context.client.getJson(api + accountList.path, accountList.query);
  // Signed out, the list answered `{error, message}` instead of an array; its HTTP status was not recorded.
  if (isJsonObject(body) && 'error' in body) throw new SessionExpiredError();
  const listed = arrayOf(body, 'accounts');
  return [...new Map(listed.map((row) => [idOf(row, 'login', 'accounts'), row])).values()];
}

async function collectTrades(context: CollectContext, api: string, login: string) {
  const rows = arrayOf(await context.client.getJson(`${api}/v1/accounts/${login}/closed-trades`), 'trades');
  for (const row of rows) {
    context.emit({
      kind: 'trade',
      externalId: `${login}:${idOf(row, 'ticket', 'trades')}`,
      data: { ...pickFields(row, TRADE_FIELDS), login },
    });
  }
}

async function collectAccount(context: CollectContext, api: string, row: unknown) {
  const login = idOf(row, 'login', 'accounts');
  if (context.isSettled(login)) return;
  const stats = objectAt(await context.client.getJson(`${api}/v1/accounts/${login}/stats`), 'stats');
  context.emit({
    kind: 'account',
    externalId: login,
    data: { ...pickFields(row, ACCOUNT_LIST_FIELDS), ...pickFields(stats, ACCOUNT_STATS_FIELDS) },
  });
  await collectTrades(context, api, login);
  if (FINAL_STATUSES.includes(String(objectAt(row, 'accounts').status))) context.settle(login);
}

function userIdOf(me: unknown): string {
  const picked = pickFields(objectAt(me, 'user'), USER_ID_PATHS);
  const id = USER_ID_PATHS.map((path) => picked[path]).find(
    (value): value is string => typeof value === 'string' && MONGO_ID.test(value),
  );
  if (id === undefined) throw new UnexpectedResponseError('user');
  return id;
}

async function collectOrders(context: CollectContext, api: string, userId: string) {
  const body = await context.client.getJson(`${api}/order/user/${userId}`, { status: 'all' });
  for (const row of arrayAt(body, 'data', 'orders')) {
    context.emit({ kind: 'order', externalId: idOf(row, 'orderId', 'orders'), data: pickFields(row, ORDER_FIELDS) });
  }
}

// The Payouts page loads its list with a POST carrying this filter; a GET to the same address answers 404.
async function collectPayouts(context: CollectContext, api: string, userId: string) {
  context.progress({ step: 'payouts', done: 0, total: null });
  const body = await context.client.readByPost(`${api}/payout/user/${userId}`, { id: userId, status: 'All' });
  const rows = arrayAt(body, 'data', 'payouts');
  for (const row of rows) {
    context.emit({ kind: 'payout', externalId: idOf(row, 'uid', 'payouts'), data: pickFields(row, PAYOUT_FIELDS) });
  }
  context.progress({ step: 'payouts', done: rows.length, total: rows.length });
}

/** The collector for any firm whose dashboard is this platform; only the addresses differ. */
export function createPlatformCollector(site: PlatformSite): FirmCollector {
  const { meta, api } = site;
  async function collect(context: CollectContext) {
    const accounts = await listAccounts(context, site);

    let done = 0;
    context.progress({ step: 'accounts', done, total: accounts.length });
    await eachLimited(accounts, meta.pace.concurrency, async (row) => {
      await collectAccount(context, api, row);
      done += 1;
      context.progress({ step: 'accounts', done, total: accounts.length });
    });

    context.progress({ step: 'orders', done: 0, total: null });
    const userId = userIdOf(await context.client.getJson(`${api}/auth/v1/me`));
    context.identify(userId);
    await collectOrders(context, api, userId);
    await collectPayouts(context, api, userId);
  }
  return { meta, collect };
}
