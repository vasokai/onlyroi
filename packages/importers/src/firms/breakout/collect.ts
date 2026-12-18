import type { CollectContext } from '../../contract/collect-context';
import { UnexpectedResponseError } from '../../contract/errors';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayOf, idOf, objectAt } from '../../runtime/shape';
import { identifyFrom, toIso, toNumber, toText } from '../../shared';
import { plainCode } from './account-code';
import { collectFills } from './collect-fills';
import { ACCOUNT_FIELDS, ACCOUNT_TYPES, COMPLETED_ORDER, ORDER_FIELDS, PAYOUT_FIELDS, PROFILE_FIELDS } from './fields';
import { API, breakoutMeta } from './meta';
import { FINISHED_STATUSES } from './statuses';

type Profiles = Map<string, JsonObject>;

async function listProfiles(context: CollectContext): Promise<Profiles> {
  const rows = arrayOf(await context.client.getJson(`${API}/users/profile/private/accounts`), 'accounts');
  return new Map(
    rows.map((row) => [plainCode(idOf(row, 'accountNumber', 'accounts')), pickFields(row, PROFILE_FIELDS)]),
  );
}

async function listAccounts(context: CollectContext): Promise<Map<string, JsonObject>> {
  const accounts = new Map<string, JsonObject>();
  for (const type of ACCOUNT_TYPES) {
    const rows = arrayOf(await context.client.getJson(`${API}/users/prop/trading-accounts`, { type }), 'accounts');
    for (const row of rows) accounts.set(plainCode(idOf(row, 'accountCode', 'accounts')), objectAt(row, 'accounts'));
  }
  return accounts;
}

function paidOrder(row: JsonObject): JsonObject | null {
  const orders = Array.isArray(row.orders) ? row.orders : [];
  const paid = orders.find((order) => isJsonObject(order) && order.status === COMPLETED_ORDER);
  return paid ? pickFields(paid, ORDER_FIELDS) : null;
}

async function collectAccount(context: CollectContext, code: string, row: JsonObject | undefined, profile: JsonObject) {
  if (context.isSettled(code)) return;
  const data = row ? { ...pickFields(row, ACCOUNT_FIELDS), order: paidOrder(row) } : {};
  context.emit({ kind: 'account', externalId: code, data: { ...data, ...profile } });
  await collectFills(context, code);
  const status = toText(row?.status) ?? toText(profile.accountStatus);
  if (status && FINISHED_STATUSES.includes(status)) context.settle(code);
}

// Money is never read from a row that is not the shape the dashboard's own table reads.
function payoutData(row: unknown): JsonObject {
  const data = pickFields(row, PAYOUT_FIELDS);
  const sound = toNumber(data.amount) !== null && toIso(data.dateCreated) !== null && toText(data.status) !== null;
  if (!sound) throw new UnexpectedResponseError('payouts');
  return data;
}

async function collect(context: CollectContext) {
  context.progress({ step: 'accounts', done: 0, total: null });
  identifyFrom(context, objectAt(await context.client.getJson(`${API}/users/account`), 'profile').userId);
  const profiles = await listProfiles(context);
  const accounts = await listAccounts(context);
  const codes = [...new Set([...accounts.keys(), ...profiles.keys()])];

  let done = 0;
  context.progress({ step: 'accounts', done, total: codes.length });
  await eachLimited(codes, breakoutMeta.pace.concurrency, async (code) => {
    await collectAccount(context, code, accounts.get(code), profiles.get(code) ?? {});
    done += 1;
    context.progress({ step: 'accounts', done, total: codes.length });
  });

  // Last, so a payout list that changed shape still leaves the accounts and trades stored.
  context.progress({ step: 'payouts', done: 0, total: null });
  for (const row of arrayOf(await context.client.getJson(`${API}/users/trading-withdrawals`), 'payouts')) {
    context.emit({ kind: 'payout', externalId: idOf(row, 'id', 'payouts'), data: payoutData(row) });
  }
}

export const breakoutCollector: FirmCollector = { meta: breakoutMeta, collect };
