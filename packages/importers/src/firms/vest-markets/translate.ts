import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { ofKind } from '../../shared';
import { vestMarketsMeta } from './meta';
import { toPurchases } from './translate-accounts';
import { firstPayoutByAccount, toPayout } from './translate-payouts';
import { toTrade } from './translate-trades';

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const payouts = ofKind(records, 'payout').map(toPayout);
  const firstPayout = firstPayoutByAccount(payouts);
  const purchases = toPurchases(ofKind(records, 'account'), firstPayout);
  const accounts = purchases.flatMap((purchase) => purchase.accounts);
  const accountIds = new Set(accounts.map((account) => account.id));
  return {
    accounts,
    challenges: purchases.map((purchase) => purchase.challenge),
    payouts,
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const vestMarketsTranslator: FirmTranslator = { meta: vestMarketsMeta, translate };
