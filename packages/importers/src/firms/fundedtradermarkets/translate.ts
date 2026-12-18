import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { accountChains, matchPurchases, ofKind } from '../../shared';
import { linkPhases } from '../../shared/tradeify-platform/link-phases';
import { fundedTraderMarketsMeta } from './meta';
import { toAccount } from './translate-accounts';
import { paidPurchases } from './purchases';
import { namedPurchase, toChallenge } from './translate-challenges';
import { toPayout } from './translate-payouts';
import { toTrade } from './translate-trades';

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const accountRecords = ofKind(records, 'account');
  const accountData = new Map(accountRecords.map((record) => [record.externalId, record.data]));
  const accounts = linkPhases(accountRecords.map((record) => toAccount(record.externalId, record.data)));
  const accountIds = new Set(accounts.map((account) => account.id));
  const chains = accountChains(accounts);
  const paid = paidPurchases(ofKind(records, 'order'));
  // An account names its purchase by the order number; an older row seen named it by id.
  const byId = new Map(
    paid.flatMap((purchase) => [
      [purchase.externalId, purchase] as const,
      [String(purchase.data.orderNumber ?? ''), purchase] as const,
    ]),
  );
  // An account that names its order is tied to it. The rest take what is left, by size and date.
  const named = new Map(
    chains.flatMap((chain) => {
      const purchase = namedPurchase(chain, accountData, byId);
      return chain[0] && purchase ? [[chain[0].id, purchase] as const] : [];
    }),
  );
  const taken = new Set([...named.values()].map((purchase) => purchase.externalId));
  const guessed = matchPurchases(
    chains.filter((chain) => chain[0] && !named.has(chain[0].id)),
    paid.filter((purchase) => !taken.has(purchase.externalId)),
  );
  return {
    accounts,
    challenges: chains.map((chain) => {
      const root = chain[0]?.id ?? '';
      return toChallenge(chain, accountData, named.get(root) ?? guessed.get(root));
    }),
    payouts: ofKind(records, 'payout').flatMap((record) => toPayout(record.externalId, record.data) ?? []),
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const fundedTraderMarketsTranslator: FirmTranslator = { meta: fundedTraderMarketsMeta, translate };
