import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { identifyFrom } from '../../shared/identify';
import { toText, toTextList } from '../../shared/values';
import { ACCOUNT_LIST_FIELDS, FINAL_PROGRESS, ORDER_FIELDS, PAYOUT_FIELDS, TRADE_FIELDS } from './fields';
import { alphaCapitalMeta, API } from './meta';
import { listAll } from './paging';

// The recorded value matched another account's internal `id`, not its login; an object shape was
// never printed, so both are read.
function successorFields(info: JsonObject): JsonObject {
  const next = info.succeeding_account;
  if (typeof next === 'string' || typeof next === 'number') return { successor_id: String(next) };
  if (!isJsonObject(next)) return {};
  return { successor_id: toText(next.id), successor_login: toText(next.login_id) };
}

function breachNames(detail: JsonObject): string[] {
  const risk = detail.risk_status;
  const hard = isJsonObject(risk) ? risk.hard_breach : undefined;
  return isJsonObject(hard) ? toTextList(hard.hard_breaches) : [];
}

async function collectTrades(context: CollectContext, login: string, platform: string) {
  const body = await context.client.getJson(`${API}/${login}/trade-history/alltrades/`, { platform });
  for (const row of arrayAt(body, 'results', 'trades')) {
    context.emit({
      kind: 'trade',
      externalId: `${login}:${idOf(row, 'position_id', 'trades')}`,
      data: { ...pickFields(row, TRADE_FIELDS), login },
    });
  }
}

async function collectAccount(context: CollectContext, row: unknown) {
  const login = idOf(row, 'login_id', 'accounts');
  if (context.isSettled(login)) return;
  const platform = idOf(row, 'platform', 'accounts');
  const detail = objectAt(
    await context.client.getJson(`${API}/v2/account-metrics/accounts/${login}/`, { platform, category: 'simple' }),
    'account',
  );
  const info = objectAt(detail.account_information, 'account');
  identifyFrom(context, info.user_id);
  context.emit({
    kind: 'account',
    externalId: login,
    data: { ...pickFields(row, ACCOUNT_LIST_FIELDS), ...successorFields(info), breaches: breachNames(detail) },
  });
  await collectTrades(context, login, platform);
  if (FINAL_PROGRESS.includes(String(objectAt(row, 'accounts').progress))) context.settle(login);
}

async function collectOrders(context: CollectContext) {
  context.progress({ step: 'orders', done: 0, total: null });
  for (const row of await listAll(context, '/v3/transaction/history/', {}, null, 'orders')) {
    context.emit({
      kind: 'order',
      externalId: idOf(row, 'payment_id', 'orders'),
      data: pickFields(row, ORDER_FIELDS),
    });
  }
}

async function collectPayouts(context: CollectContext) {
  context.progress({ step: 'payouts', done: 0, total: null });
  for (const row of await listAll(context, '/v2/payouts/history/', { type: 'profit_share' }, null, 'payouts')) {
    context.emit({
      kind: 'payout',
      externalId: idOf(row, 'reference', 'payouts'),
      data: pickFields(row, PAYOUT_FIELDS),
    });
  }
}

async function collect(context: CollectContext) {
  const listed = await listAll(context, '/v2/account-metrics/accounts/', {}, 'accounts', 'accounts');
  const accounts = [...new Map(listed.map((row) => [idOf(row, 'login_id', 'accounts'), row])).values()];

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, alphaCapitalMeta.pace.concurrency, async (row) => {
    await collectAccount(context, row);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  await collectOrders(context);
  await collectPayouts(context);
}

export const alphaCapitalCollector: FirmCollector = { meta: alphaCapitalMeta, collect };
