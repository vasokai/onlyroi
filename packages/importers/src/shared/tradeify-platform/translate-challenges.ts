import { entityId, type Account, type Challenge } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toIso, toNumber, toText } from '..';
export function programOf(planName: string): string {
  return planName.replace(/\s+(?:Challenge\s+Phase\s+I{1,2}|Funded)\b/, '').trim();
}

// `order.account` is the Phase 1 login the purchase created; the earliest order wins if several name it.
export function ordersByAccount(orders: readonly RawRecord[]): Map<string, RawRecord> {
  const byAccount = new Map<string, RawRecord>();
  const sorted = [...orders].sort((a, b) => String(a.data.createdAt).localeCompare(String(b.data.createdAt)));
  for (const order of sorted) {
    const login = toText(order.data.account);
    if (login && !byAccount.has(login)) byAccount.set(login, order);
  }
  return byAccount;
}

export function toChallenge(
  firm: string,
  chain: readonly Account[],
  orders: ReadonlyMap<string, RawRecord>,
  labels: ReadonlyMap<string, string>,
): Challenge {
  const root = chain[0] as Account;
  const order = orders.get(root.externalId)?.data;
  const fee = order ? toNumber(order.total) : null;
  return {
    id: entityId(firm, root.externalId),
    firm,
    externalId: root.externalId,
    program: programOf(toText(order?.planName) ?? labels.get(root.externalId) ?? ''),
    size: root.size,
    purchasedAt: order ? toIso(order.createdAt) : null,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}
