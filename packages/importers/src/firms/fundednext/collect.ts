import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { idOf, objectAt } from '../../runtime/shape';
import { identifyFrom, toNumber } from '../../shared';
import {
  ACCOUNT_FIELDS,
  DISBURSED_TOTAL_ID,
  LIST_TYPES,
  ORDER_FIELDS,
  PAYOUT_FIELDS,
  PAYOUT_TABS,
  PAYOUT_TOTAL_FIELDS,
  TRADE_FIELDS,
} from './fields';
import { API, fundednextMeta } from './meta';
import { eachPage } from './pages';

interface Listed {
  row: unknown;
  listType: string;
}

interface History {
  cycleStartedAt: string | null;
  lastCloseTime: number | null;
}

// Seen 7 Dec 2026: the active and breached lists put the paginator at `data`, the inactive list at `data.data`.
function accountsPager(body: JsonObject): JsonObject {
  const outer = objectAt(body.data, 'accounts');
  return Array.isArray(outer.data) ? outer : objectAt(outer.data, 'accounts');
}

async function listAccounts(context: CollectContext): Promise<Listed[]> {
  const byLogin = new Map<string, Listed>();
  for (const listType of LIST_TYPES) {
    const query = { type: listType, limit: 20, order_type: 'newest' };
    await eachPage(context, { path: '/api/v2/get-accounts', query, pager: accountsPager, step: 'accounts' }, (rows) => {
      for (const row of rows) {
        const login = idOf(row, 'login', 'accounts');
        identifyFrom(context, objectAt(row, 'accounts').customer_id);
        if (!byLogin.has(login)) byLogin.set(login, { row, listType });
      }
    });
  }
  return [...byLogin.values()];
}

function earliestCycle(body: JsonObject): string | null {
  const data = body.data;
  const cycles = isJsonObject(data) && Array.isArray(data.trading_cycles) ? data.trading_cycles : [];
  const starts = cycles.flatMap((cycle) =>
    isJsonObject(cycle) && typeof cycle.created_at === 'string' ? [cycle.created_at] : [],
  );
  // "YYYY-MM-DD HH:MM:SS" sorts as text.
  return starts.sort()[0] ?? null;
}

async function collectTrades(context: CollectContext, accountId: string, login: string): Promise<History> {
  const history: History = { cycleStartedAt: null, lastCloseTime: null };
  const request = {
    path: '/api/v1/trading-history',
    query: { account_id: accountId },
    pager: ['data', 'trades'],
    step: 'trades',
  };
  await eachPage(context, request, (rows, body) => {
    history.cycleStartedAt ??= earliestCycle(body);
    for (const row of rows) {
      const closeTime = toNumber(objectAt(row, 'trades').close_time);
      if (closeTime !== null) history.lastCloseTime = Math.max(history.lastCloseTime ?? closeTime, closeTime);
      context.emit({
        kind: 'trade',
        externalId: `${login}:${idOf(row, 'ticket', 'trades')}`,
        data: { ...pickFields(row, TRADE_FIELDS), login },
      });
    }
  });
  return history;
}

async function collectAccount(context: CollectContext, { row, listType }: Listed) {
  const login = idOf(row, 'login', 'accounts');
  if (context.isSettled(login)) return;
  const history = await collectTrades(context, idOf(row, 'id', 'accounts'), login);
  context.emit({
    kind: 'account',
    externalId: login,
    data: {
      ...pickFields(row, ACCOUNT_FIELDS),
      list_type: listType,
      cycle_started_at: history.cycleStartedAt,
      last_close_time: history.lastCloseTime,
    },
  });
  if (listType !== 'active') context.settle(login);
}

async function collectOrders(context: CollectContext) {
  const query = { category: 'cfds', per_page: 20, sort: 'newest' };
  const request = { path: '/api/v1/pending-payment-history', query, pager: ['data', 'orders'], step: 'orders' };
  await eachPage(context, request, (rows) => {
    for (const row of rows) {
      context.emit({ kind: 'order', externalId: idOf(row, 'id', 'orders'), data: pickFields(row, ORDER_FIELDS) });
    }
  });
}

// Kept for an account whose lists come back empty while the stats still count a payout.
async function collectPayoutTotal(context: CollectContext) {
  const body = objectAt(await context.client.getJson(`${API}/api/v2/payouts/history`, { stats: 1 }), 'payout-stats');
  const disbursed = objectAt(objectAt(body.data, 'payout-stats').disbursed_payout, 'payout-stats');
  if ((toNumber(disbursed.count) ?? 0) === 0) return;
  context.emit({
    kind: 'payout',
    externalId: DISBURSED_TOTAL_ID,
    data: { ...pickFields(disbursed, PAYOUT_TOTAL_FIELDS), aggregate: true },
  });
}

async function collectPayouts(context: CollectContext) {
  let listed = 0;
  for (const tab of PAYOUT_TABS) {
    const request = {
      path: '/api/v2/payouts/history',
      query: { per_page: 20, tab },
      pager: ['data', 'payouts_data'],
      step: 'payouts',
    };
    await eachPage(context, request, (rows) => {
      for (const row of rows) {
        // A row has no id of its own; `group_id` is the one value on it that no other row shares.
        const externalId = idOf(row, 'group_id', 'payouts');
        context.emit({ kind: 'payout', externalId, data: pickFields(row, PAYOUT_FIELDS) });
        listed += 1;
      }
    });
  }
  if (listed === 0) await collectPayoutTotal(context);
}

async function collect(context: CollectContext) {
  const accounts = await listAccounts(context);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, fundednextMeta.pace.concurrency, async (listed) => {
    await collectAccount(context, listed);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  context.progress({ step: 'orders', done: 0, total: null });
  await collectOrders(context);

  context.progress({ step: 'payouts', done: 0, total: null });
  await collectPayouts(context);
}

export const fundednextCollector: FirmCollector = { meta: fundednextMeta, collect };
