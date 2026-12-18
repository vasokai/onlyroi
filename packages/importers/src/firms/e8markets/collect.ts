import type { CollectContext } from '../../contract/collect-context';
import { UnexpectedResponseError } from '../../contract/errors';
import type { FirmCollector } from '../../contract/importer';
import { isJsonObject } from '../../contract/json';
import { eachLimited } from '../../runtime/each-limited';
import { pickFields } from '../../runtime/pick-fields';
import { idOf, objectAt } from '../../runtime/shape';
import { toText } from '../../shared';
import {
  ACCOUNT_FIELDS,
  EXCLUDED_ACCOUNT_TYPES,
  FINAL_STATES,
  ORDER_FIELDS,
  TRADE_FIELDS,
  TRADE_TYPES,
  WITHDRAWAL_FIELDS,
} from './fields';
import { eachNode } from './graphql';
import { e8marketsMeta } from './meta';
import {
  GET_ACCOUNTS,
  GET_ORDERS,
  GET_ORDERS_AS_PAGE,
  GET_TRADE_HISTORY,
  GET_WITHDRAWALS,
  type Operation,
} from './queries';

const newestFirst = (column: string) => [{ column, desc: true }];

async function listAccounts(context: CollectContext): Promise<unknown[]> {
  const byNumber = new Map<string, unknown>();
  const filter = { account_type_name: { notIn: [...EXCLUDED_ACCOUNT_TYPES] } };
  await eachNode(context, GET_ACCOUNTS, { filter, sort: newestFirst('created_at') }, (node) => {
    byNumber.set(idOf(node, 'account_id', 'accounts'), node);
  });
  return [...byNumber.values()];
}

// Trades are filtered by the account's internal `id`, not the number the trader sees.
async function collectTrades(context: CollectContext, internalId: string, accountNumber: string) {
  const filter = { account: { eq: internalId }, type: { in: [...TRADE_TYPES] } };
  await eachNode(context, GET_TRADE_HISTORY, { filter, sort: newestFirst('close_datetime') }, (node) => {
    context.emit({
      kind: 'trade',
      externalId: `${accountNumber}:${idOf(node, 'trade_id', 'trades')}`,
      data: { ...pickFields(node, TRADE_FIELDS), account_id: accountNumber },
    });
  });
}

async function collectAccount(context: CollectContext, node: unknown) {
  const accountNumber = idOf(node, 'account_id', 'accounts');
  if (context.isSettled(accountNumber)) return;
  context.emit({ kind: 'account', externalId: accountNumber, data: pickFields(node, ACCOUNT_FIELDS) });
  await collectTrades(context, idOf(node, 'id', 'accounts'), accountNumber);
  if (FINAL_STATES.includes(String(objectAt(node, 'accounts').state))) context.settle(accountNumber);
}

function accountNumbersOf(order: unknown): string[] {
  const accounts = objectAt(order, 'orders').accounts;
  if (!Array.isArray(accounts)) return [];
  return accounts.flatMap((account) => (isJsonObject(account) ? (toText(account.account_id) ?? []) : []));
}

async function readOrders(context: CollectContext, operation: Operation) {
  const nodes: unknown[] = [];
  await eachNode(context, operation, { filter: {}, sort: newestFirst('created_at') }, (node) => nodes.push(node));
  return nodes;
}

// Without the account numbers the translator matches orders to accounts by time instead.
async function collectOrders(context: CollectContext) {
  const nodes = await readOrders(context, GET_ORDERS).catch((error: unknown) => {
    if (!(error instanceof UnexpectedResponseError)) throw error;
    return readOrders(context, GET_ORDERS_AS_PAGE);
  });
  for (const node of nodes) {
    context.emit({
      kind: 'order',
      externalId: idOf(node, 'order_number', 'orders'),
      data: { ...pickFields(node, ORDER_FIELDS), account_ids: accountNumbersOf(node) },
    });
  }
}

async function collectWithdrawals(context: CollectContext) {
  await eachNode(context, GET_WITHDRAWALS, { filter: {}, sort: newestFirst('withdrawal_datetime') }, (node) => {
    context.emit({
      kind: 'payout',
      externalId: idOf(node, 'id', 'payouts'),
      data: pickFields(node, WITHDRAWAL_FIELDS),
    });
  });
}

async function collect(context: CollectContext) {
  const accounts = await listAccounts(context);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  await eachLimited(accounts, e8marketsMeta.pace.concurrency, async (node) => {
    await collectAccount(context, node);
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  });

  context.progress({ step: 'orders', done: 0, total: null });
  await collectOrders(context);

  context.progress({ step: 'payouts', done: 0, total: null });
  await collectWithdrawals(context);
}

export const e8marketsCollector: FirmCollector = { meta: e8marketsMeta, collect };
