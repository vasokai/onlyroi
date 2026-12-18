import { entityId, type Account, type Challenge, type Dataset, type Trade } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { accountChains, ofKind } from '../../shared';
import { accountNumberOf, programOf } from './account-data';
import { myfundedperpsMeta } from './meta';
import { purchasesByAccountNumber, type Purchase } from './purchases';
import { toAccount } from './translate-account';
import { toPayout, toTrade } from './translate-activity';

const FIRM = myfundedperpsMeta.slug;

function lastCloseByAccount(trades: readonly Trade[]): Map<string, string> {
  const last = new Map<string, string>();
  for (const trade of trades) {
    const current = last.get(trade.accountId);
    if (!current || trade.closedAt > current) last.set(trade.accountId, trade.closedAt);
  }
  return last;
}

function purchaseOf(data: JsonObject | undefined, purchases: ReadonlyMap<string, Purchase>): Purchase | undefined {
  const number = data ? accountNumberOf(data) : null;
  return number ? purchases.get(number) : undefined;
}

function toChallenge(
  chain: readonly Account[],
  rawById: ReadonlyMap<string, JsonObject>,
  purchases: ReadonlyMap<string, Purchase>,
): Challenge {
  const root = chain[0] as Account;
  const raw = rawById.get(root.externalId);
  const purchase = purchaseOf(raw, purchases);
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: (raw && programOf(raw)) ?? purchase?.program ?? `$${root.size.toLocaleString('en-US')}`,
    size: root.size,
    purchasedAt: purchase?.purchasedAt ?? root.startedAt,
    fee: purchase?.fee ?? null,
    feeSource: purchase ? 'firm' : 'unknown',
    accountIds: chain.map((account) => account.id),
  };
}

function translate(records: readonly RawRecord[]): Dataset {
  const accountRecords = ofKind(records, 'account');
  const rawById = new Map(accountRecords.map((record) => [record.externalId, record.data]));
  const purchases = purchasesByAccountNumber(records);
  const trades = ofKind(records, 'trade').flatMap((record) => toTrade(record.externalId, record.data) ?? []);
  const lastClose = lastCloseByAccount(trades);
  const accounts = accountRecords.map((record) =>
    toAccount(
      record.externalId,
      record.data,
      purchaseOf(record.data, purchases),
      lastClose.get(entityId(FIRM, record.externalId)),
    ),
  );
  const accountIds = new Set(accounts.map((account) => account.id));
  return {
    accounts,
    challenges: accountChains(accounts).map((chain) => toChallenge(chain, rawById, purchases)),
    payouts: ofKind(records, 'payout')
      .filter((record) => record.data.sandbox !== true)
      .map((record) => toPayout(record.externalId, record.data)),
    trades: trades.filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const myfundedperpsTranslator: FirmTranslator = { meta: myfundedperpsMeta, translate };
