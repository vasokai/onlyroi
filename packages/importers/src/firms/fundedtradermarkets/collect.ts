import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { pickFields } from '../../runtime/pick-fields';
import { idOf } from '../../runtime/shape';
import { collectTrades } from './collect-trades';
import { ACCOUNT_FIELDS, PAYOUT_FIELDS, PURCHASE_FIELDS } from './fields';
import { fundedTraderMarketsMeta } from './meta';
import { pageLists } from './page-props';
import { payoutKey } from './payout-key';

// A breached account's full row is under `breachedAccounts`; under `accounts` it has only a short menu row.
// An account is whatever every list says of it together, whichever the page sends first.
const ACCOUNT_LISTS = ['accounts', 'breachedAccounts'];

async function collectAccounts(context: CollectContext) {
  const lists = await pageLists(context, '/accounts', ACCOUNT_LISTS, 'accounts');
  const byNumber = new Map<string, JsonObject>();
  for (const row of lists.flat()) {
    if (!isJsonObject(row) || !('accountNr' in row)) continue;
    const accountNr = idOf(row, 'accountNr', 'accounts');
    byNumber.set(accountNr, { ...byNumber.get(accountNr), ...pickFields(row, ACCOUNT_FIELDS) });
  }
  for (const [accountNr, data] of byNumber) context.emit({ kind: 'account', externalId: accountNr, data });
  context.progress({ step: 'accounts', done: byNumber.size, total: byNumber.size });
}

async function collectPurchases(context: CollectContext) {
  const [purchases = []] = await pageLists(context, '/billing', 'purchases', 'orders');
  for (const row of purchases) {
    context.emit({ kind: 'order', externalId: idOf(row, 'id', 'orders'), data: pickFields(row, PURCHASE_FIELDS) });
  }
}

async function collectPayouts(context: CollectContext) {
  const [payouts = []] = await pageLists(context, '/rewards', 'payouts', 'payouts');
  for (const row of payouts) {
    const data = pickFields(row, PAYOUT_FIELDS);
    context.emit({ kind: 'payout', externalId: payoutKey(data), data });
  }
}

async function collect(context: CollectContext) {
  context.progress({ step: 'accounts', done: 0, total: null });
  await collectAccounts(context);

  context.progress({ step: 'orders', done: 0, total: null });
  await collectPurchases(context);

  context.progress({ step: 'payouts', done: 0, total: null });
  await collectPayouts(context);

  context.progress({ step: 'trades', done: 0, total: null });
  await collectTrades(context);
}

export const fundedTraderMarketsCollector: FirmCollector = { meta: fundedTraderMarketsMeta, collect };
