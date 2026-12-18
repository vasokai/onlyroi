import { entityId, type Account, type Challenge } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toText } from '../../shared';
import { fundedTraderMarketsMeta } from './meta';
import type { PaidPurchase } from './purchases';

const FIRM = fundedTraderMarketsMeta.slug;
export function programOf(label: string): string {
  return label.replace(/\s+P\d\b.*$/, '').trim();
}

// `account.order` is the id of the purchase that created the account; the first account in a chain that has one wins.
export function namedPurchase(
  chain: readonly Account[],
  accountData: ReadonlyMap<string, JsonObject>,
  purchases: ReadonlyMap<string, PaidPurchase>,
): PaidPurchase | undefined {
  for (const account of chain) {
    const orderId = toText(accountData.get(account.externalId)?.order);
    const purchase = orderId ? purchases.get(orderId) : undefined;
    if (purchase) return purchase;
  }
  return undefined;
}

export function toChallenge(
  chain: readonly Account[],
  accountData: ReadonlyMap<string, JsonObject>,
  purchase: PaidPurchase | undefined,
): Challenge {
  const root = chain[0] as Account;
  const fee = purchase ? toNumber(purchase.data.totalPrice) : null;
  const label = toText(accountData.get(root.externalId)?.['program.label']) ?? '';
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: toText(purchase?.data.programName) ?? programOf(label),
    size: root.size,
    purchasedAt: purchase?.purchasedAt ?? null,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}
