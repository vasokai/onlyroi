import { entityId, type Account, type Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { accountChains, ofKind } from '../../shared';
import { linkPhases } from './link-phases';
import { isPaid, matchOrders } from './match-orders';
import { e8marketsMeta } from './meta';
import { toAccount } from './translate-accounts';
import { toChallenge, toOrphanChallenge } from './translate-challenges';
import { toPayout } from './translate-payouts';
import { toTrade } from './translate-trades';

const FIRM = e8marketsMeta.slug;
const rootOf = (chain: readonly Account[]) => chain[0] as Account;

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const accountRecords = ofKind(records, 'account');
  const types = new Map(
    accountRecords.map((record) => [entityId(FIRM, record.externalId), String(record.data.account_type_name ?? '')]),
  );
  const accounts = linkPhases(
    accountRecords.map((record) => toAccount(record.externalId, record.data)),
    types,
  );
  const accountIds = new Set(accounts.map((account) => account.id));
  const chains = accountChains(accounts);
  const orders = ofKind(records, 'order');
  const matched = matchOrders(chains, orders);
  const used = new Set([...matched.values()].map((order) => order.externalId));
  return {
    accounts,
    challenges: [
      ...chains.map((chain) => toChallenge(chain, matched.get(rootOf(chain).id), types.get(rootOf(chain).id) ?? '')),
      ...orders.filter((order) => isPaid(order) && !used.has(order.externalId)).map(toOrphanChallenge),
    ],
    payouts: ofKind(records, 'payout').flatMap((record) => toPayout(record.externalId, record.data) ?? []),
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const e8marketsTranslator: FirmTranslator = { meta: e8marketsMeta, translate };
