import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import type { RawRecord } from '../../contract/raw-record';
import { accountChains, ofKind } from '../../shared';
import { isChallengeAccount, toAccount } from './accounts';
import { purchasesByLogin, toChallenge } from './challenges';
import { fundednextMeta } from './meta';
import { linkPhases } from './pairing';
import { toPayouts } from './payouts';
import { toTrade } from './trades';

function translate(records: readonly RawRecord[]): Dataset {
  const accountRecords = ofKind(records, 'account').filter((record) => isChallengeAccount(record.data));
  const rawById = new Map(accountRecords.map((record) => [record.externalId, record.data]));
  const accounts = linkPhases(accountRecords.map((record) => toAccount(record.externalId, record.data)));
  const accountIds = new Set(accounts.map((account) => account.id));
  const purchases = purchasesByLogin(ofKind(records, 'order'));
  return {
    accounts,
    challenges: accountChains(accounts).map((chain) => toChallenge(chain, rawById, purchases)),
    payouts: toPayouts(ofKind(records, 'payout')),
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const fundednextTranslator: FirmTranslator = { meta: fundednextMeta, translate };
