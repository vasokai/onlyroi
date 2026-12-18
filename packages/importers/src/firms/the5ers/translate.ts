import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { ofKind } from '../../shared';
import { the5ersMeta } from './meta';
import { toAccount } from './translate-accounts';
import { toChallenge } from './translate-challenges';
import { toPayout } from './translate-payouts';
import { toTrade } from './translate-trades';

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const accounts = ofKind(records, 'account').map((record) => toAccount(record.externalId, record.data));
  const accountIds = new Set(accounts.map((account) => account.id));
  return {
    accounts,
    challenges: ofKind(records, 'order').flatMap((record) => toChallenge(record.externalId, record.data) ?? []),
    payouts: ofKind(records, 'payout').flatMap((record) => toPayout(record.externalId, record.data) ?? []),
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const the5ersTranslator: FirmTranslator = { meta: the5ersMeta, translate };
