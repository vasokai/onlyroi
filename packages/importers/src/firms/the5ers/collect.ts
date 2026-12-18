import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import {
  ACCOUNT_FIELDS,
  BALANCE_FIELDS,
  FINAL_ACCOUNT_STATUSES,
  PAYOUT_FIELDS,
  PURCHASE_FIELDS,
  PURCHASE_ITEM_FIELDS,
  SKIPPED_ACCOUNT_TYPES,
  TRADE_FIELDS,
} from './fields';
import { API, the5ersMeta } from './meta';
import { eachPage } from './pages';

async function listAccounts(context: CollectContext): Promise<unknown[]> {
  const accounts: unknown[] = [];
  await eachPage(context, { path: '/account/paginate', step: 'accounts', wrapped: true }, (rows) => {
    for (const row of rows) {
      idOf(row, 'tsAccountId', 'accounts');
      const type = idOf(row, 'type', 'accounts');
      idOf(row, 'status', 'accounts');
      if (!SKIPPED_ACCOUNT_TYPES.includes(type)) accounts.push(row);
    }
  });
  return accounts;
}

async function collectTrades(context: CollectContext, accountId: string) {
  const request = { path: `/position/closed/${accountId}`, step: 'trades', wrapped: false };
  await eachPage(context, request, (rows) => {
    for (const row of rows) {
      context.emit({
        kind: 'trade',
        externalId: `${accountId}:${idOf(row, 'externalId', 'trades')}`,
        data: { ...pickFields(row, TRADE_FIELDS), tsAccountId: accountId },
      });
    }
  });
}

async function collectAccount(context: CollectContext, row: unknown) {
  const accountId = idOf(row, 'tsAccountId', 'accounts');
  if (context.isSettled(accountId)) return;
  const balance = await context.client.getJson(`${API}/account/${accountId}/balance`);
  const figures = isJsonObject(balance) && isJsonObject(balance.data) ? balance.data : balance;
  context.emit({
    kind: 'account',
    externalId: accountId,
    data: { ...pickFields(row, ACCOUNT_FIELDS), ...pickFields(figures, BALANCE_FIELDS) },
  });
  await collectTrades(context, accountId);
  if (FINAL_ACCOUNT_STATUSES.includes(String(objectAt(row, 'accounts').status))) context.settle(accountId);
}

async function collectPurchases(context: CollectContext) {
  await eachPage(context, { path: '/purchase', step: 'orders', wrapped: true }, (rows) => {
    for (const row of rows) {
      idOf(row, 'status', 'orders');
      const items = arrayAt(row, 'items', 'orders').map((item) => pickFields(item, PURCHASE_ITEM_FIELDS));
      objectAt(objectAt(row, 'orders').paymentData, 'orders');
      context.emit({
        kind: 'order',
        externalId: idOf(row, 'purchaseId', 'orders'),
        data: { ...pickFields(row, PURCHASE_FIELDS), items },
      });
    }
  });
}

// `filters[type]=account` is what the dashboard sends: it leaves affiliate commissions out.
async function collectPayouts(context: CollectContext) {
  const request = { path: '/payout/paginate', query: { 'filters[type]': 'account' }, step: 'payouts', wrapped: true };
  await eachPage(context, request, (rows) => {
    for (const row of rows) {
      idOf(row, 'status', 'payouts');
      context.emit({ kind: 'payout', externalId: idOf(row, '_id', 'payouts'), data: pickFields(row, PAYOUT_FIELDS) });
    }
  });
}

async function collect(context: CollectContext) {
  const accounts = await listAccounts(context);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, the5ersMeta.pace.concurrency, async (row) => {
    await collectAccount(context, row);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  context.progress({ step: 'orders', done: 0, total: null });
  await collectPurchases(context);

  context.progress({ step: 'payouts', done: 0, total: null });
  await collectPayouts(context);
}

export const the5ersCollector: FirmCollector = { meta: the5ersMeta, collect };
