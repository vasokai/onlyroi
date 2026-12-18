import { entityId, type Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import type { RawRecord } from '../../contract/raw-record';
import { accountChains } from '../../shared/chains';
import { ofKind } from '../../shared/records';
import { isChallengeAccount, successorResolver, toAccount } from './accounts';
import { paidOrdersByLogin, toChallenge } from './challenges';
import { alphaCapitalMeta, FIRM } from './meta';
import { toPayout } from './payouts';
import { linkByStartOrder } from './successors';
import { lastCloseByAccount, toTrade } from './trades';

function translate(records: readonly RawRecord[]): Dataset {
  const accountRecords = ofKind(records, 'account').filter((record) => isChallengeAccount(record.data));
  const accountIds = new Set(accountRecords.map((record) => entityId(FIRM, record.externalId)));
  const trades = ofKind(records, 'trade')
    .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
    .filter((trade) => accountIds.has(trade.accountId));
  const links = { lastCloseByAccount: lastCloseByAccount(trades), successorLogin: successorResolver(accountRecords) };
  const accounts = linkByStartOrder(accountRecords.map((record) => toAccount(record, links)));
  const rawByLogin = new Map(accountRecords.map((record) => [record.externalId, record.data]));
  const orders = paidOrdersByLogin(records);
  return {
    accounts,
    challenges: accountChains(accounts).map((chain) => toChallenge(chain, rawByLogin, orders)),
    payouts: ofKind(records, 'payout').map((record) => toPayout(record.externalId, record.data)),
    trades,
  };
}

export const alphaCapitalTranslator: FirmTranslator = { meta: alphaCapitalMeta, translate };
