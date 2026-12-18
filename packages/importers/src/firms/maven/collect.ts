import type { CollectContext } from '../../contract/collect-context';
import type { FirmCollector } from '../../contract/importer';
import type { JsonObject } from '../../contract/json';
import { pickFields } from '../../runtime/pick-fields';
import { arrayAt, idOf, objectAt } from '../../runtime/shape';
import { identifyFrom } from '../../shared';
import {
  ACCOUNT_FIELDS,
  ACTIVE_STATUS,
  CHALLENGE_FIELDS,
  PAYOUT_FIELDS,
  STANDING_FIELDS,
  TRADE_FIELDS,
} from './fields';
import { mavenMeta, ORIGIN } from './meta';
import { eachPage } from './pages';

// What the trade table itself sends: newest first.
const TRADE_SORT = JSON.stringify([{ key: 'createdAt', desc: true }]);

/** Each login's standing and dates, which the challenge list leaves out. */
async function standings(context: CollectContext): Promise<Map<string, JsonObject>> {
  const byLogin = new Map<string, JsonObject>();
  await eachPage(context, { path: '/api/accounts', step: 'accounts', rows: 'logins' }, (rows) => {
    for (const row of rows) byLogin.set(idOf(row, 'login', 'accounts'), pickFields(row, STANDING_FIELDS));
  });
  return byLogin;
}

async function collectTrades(context: CollectContext, accountId: string) {
  const request = {
    path: '/api/dashboard-service/trades',
    query: { traderAccountId: accountId, sort: TRADE_SORT },
    step: 'trades',
    rows: 'data',
  };
  await eachPage(context, request, (rows) => {
    for (const row of rows) {
      const trade = objectAt(row, 'trades');
      const ticket = idOf(trade, trade.tradeId === undefined ? 'id' : 'tradeId', 'trades');
      context.emit({
        kind: 'trade',
        externalId: `${accountId}:${ticket}`,
        data: { ...pickFields(trade, TRADE_FIELDS), traderAccountId: accountId },
      });
    }
  });
}

async function collectAccount(context: CollectContext, row: unknown, standing: JsonObject | undefined) {
  const accountId = idOf(row, 'id', 'accounts');
  idOf(row, 'phaseNumber', 'accounts');
  if (context.isSettled(accountId)) return;
  context.emit({ kind: 'account', externalId: accountId, data: { ...pickFields(row, ACCOUNT_FIELDS), ...standing } });
  await collectTrades(context, accountId);
  if (standing?.status !== undefined && standing.status !== ACTIVE_STATUS) context.settle(accountId);
}

async function collectPayouts(context: CollectContext, userId: string) {
  const request = { path: `/api/wallet-service/withdraw/user/${userId}`, step: 'payouts', rows: 'data' };
  await eachPage(context, request, (rows) => {
    for (const row of rows) {
      idOf(row, 'status', 'payouts');
      context.emit({ kind: 'payout', externalId: idOf(row, 'id', 'payouts'), data: pickFields(row, PAYOUT_FIELDS) });
    }
  });
}

async function collect(context: CollectContext) {
  context.progress({ step: 'accounts', done: 0, total: null });
  const challenges = arrayAt(
    await context.client.getJson(`${ORIGIN}/api/trader-accounts`),
    'userChallenges',
    'accounts',
  );
  const byLogin = await standings(context);

  const accounts: unknown[] = [];
  let userId: string | null = null;
  for (const row of challenges) {
    userId ??= idOf(row, 'userId', 'accounts');
    context.emit({ kind: 'order', externalId: idOf(row, 'id', 'accounts'), data: pickFields(row, CHALLENGE_FIELDS) });
    accounts.push(...arrayAt(row, 'tradersAccounts', 'accounts'));
  }
  identifyFrom(context, userId ?? undefined);

  let done = 0;
  context.progress({ step: 'accounts', done, total: accounts.length });
  for (const row of accounts) {
    await collectAccount(context, row, byLogin.get(idOf(row, 'brokerTraderId', 'accounts')));
    done += 1;
    context.progress({ step: 'accounts', done, total: accounts.length });
  }

  // The payout list is asked for by the trader's id, which only a challenge row carries.
  if (userId === null) return;
  context.progress({ step: 'payouts', done: 0, total: null });
  await collectPayouts(context, userId);
}

export const mavenCollector: FirmCollector = { meta: mavenMeta, collect };
