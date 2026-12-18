import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { ofKind } from '../../shared';
import { breakoutMeta } from './meta';
import { toAccounts, toChallenges } from './translate-accounts';
import { toPayout } from './translate-payouts';
import { toTrades } from './translate-trades';

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const accountRecords = ofKind(records, 'account');
  const accounts = toAccounts(accountRecords);
  const accountIds = new Set(accounts.map((account) => account.id));
  return {
    accounts,
    challenges: toChallenges(accounts, accountRecords),
    payouts: ofKind(records, 'payout').map((record) => toPayout(record, accountIds)),
    trades: toTrades(ofKind(records, 'trade')).filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const breakoutTranslator: FirmTranslator = { meta: breakoutMeta, translate };
