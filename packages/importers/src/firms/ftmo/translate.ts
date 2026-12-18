import type { Dataset } from '@onlyroi/core';
import type { FirmTranslator } from '../../contract/importer';
import { accountChains, matchPurchases, ofKind } from '../../shared';
import { linkPhases } from '../../shared/tradeify-platform/link-phases';
import { ftmoMeta } from './meta';
import { paidOrders } from './orders';
import { productLineName } from './product-line';
import { toAccount } from './translate-accounts';
import { chainChallenge, orderChallenge } from './translate-challenges';
import { toTrade } from './translate-trades';

// An account's start is given as midnight of its first day, so a payment later that day reads as after it.
const START_SLACK_MS = 36 * 60 * 60 * 1000;
// A pass is stamped at the end of its day and the next step at the start of that same day.
const DAY_MS = 24 * 60 * 60 * 1000;

function translate(records: Parameters<FirmTranslator['translate']>[0]): Dataset {
  const accountRecords = ofKind(records, 'account');
  const accounts = linkPhases(
    accountRecords.map((record) => toAccount(record.externalId, record.data)),
    DAY_MS,
  );
  const lineOf = new Map(accountRecords.map((record) => [record.externalId, productLineName(record.data.productLine)]));
  const accountIds = new Set(accounts.map((account) => account.id));
  const chains = accountChains(accounts);
  const orders = paidOrders(ofKind(records, 'order'));
  const matched = matchPurchases(chains, orders, { startSlackMs: START_SLACK_MS });
  const used = new Set([...matched.values()].map((order) => order.externalId));
  return {
    accounts,
    challenges: [
      ...chains.map((chain) =>
        chainChallenge(chain, matched.get(chain[0]?.id ?? ''), lineOf.get(chain[0]?.externalId ?? '') ?? ''),
      ),
      ...orders.filter((order) => !used.has(order.externalId)).map(orderChallenge),
    ],
    payouts: [],
    trades: ofKind(records, 'trade')
      .flatMap((record) => toTrade(record.externalId, record.data) ?? [])
      .filter((trade) => accountIds.has(trade.accountId)),
  };
}

export const ftmoTranslator: FirmTranslator = { meta: ftmoMeta, translate };
