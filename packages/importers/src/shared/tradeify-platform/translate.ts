import type { Dataset } from '@onlyroi/core';
import type { FirmMeta } from '../../contract/firm-meta';
import type { FirmTranslator } from '../../contract/importer';
import { accountChains, ofKind } from '..';
import { linkPhases } from './link-phases';
import { toAccount } from './translate-accounts';
import { ordersByAccount, toChallenge } from './translate-challenges';
import { toPayout } from './translate-payouts';
import { toTrade } from './translate-trades';

export function createPlatformTranslator(meta: FirmMeta): FirmTranslator {
  const firm = meta.slug;
  function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
    const accountRecords = ofKind(records, 'account');
    const labels = new Map(accountRecords.map((record) => [record.externalId, String(record.data.label ?? '')]));
    const accounts = linkPhases(accountRecords.map((record) => toAccount(firm, record.externalId, record.data)));
    const accountIds = new Set(accounts.map((account) => account.id));
    const orders = ordersByAccount(ofKind(records, 'order'));
    return {
      accounts,
      challenges: accountChains(accounts).map((chain) => toChallenge(firm, chain, orders, labels)),
      payouts: ofKind(records, 'payout').flatMap((record) => toPayout(firm, record.externalId, record.data) ?? []),
      trades: ofKind(records, 'trade')
        .flatMap((record) => toTrade(firm, record.externalId, record.data) ?? [])
        .filter((trade) => accountIds.has(trade.accountId)),
    };
  }
  return { meta, translate };
}
