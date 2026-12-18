import type { Account } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toTextList } from '../../shared';
import { toUtcIso } from './dates';

export const isPaid = (order: RawRecord) => order.data.state === 'paid';

export const paidAt = (order: RawRecord) => toUtcIso(order.data.payment_datetime) ?? toUtcIso(order.data.created_at);

const timeOf = (iso: string | null) => (iso === null ? Number.NaN : Date.parse(iso));

function namedOrder(chain: readonly Account[], orders: readonly RawRecord[], claimed: ReadonlySet<string>) {
  const numbers = new Set(chain.map((account) => account.externalId));
  return orders.find(
    (order) => !claimed.has(order.externalId) && toTextList(order.data.account_ids).some((id) => numbers.has(id)),
  );
}

// The fallback when an order names no account: the unclaimed order paid last before the first account opened.
function latestBefore(root: Account, orders: readonly RawRecord[], claimed: ReadonlySet<string>) {
  const start = timeOf(root.startedAt);
  let best: RawRecord | undefined;
  for (const order of orders) {
    const paid = timeOf(paidAt(order));
    if (claimed.has(order.externalId) || !(paid <= start)) continue;
    if (!best || paid > timeOf(paidAt(best))) best = order;
  }
  return best;
}

/** One paid order per purchase chain, keyed by the chain's first account id. Unpaid orders are never a fee. */
export function matchOrders(chains: readonly Account[][], orders: readonly RawRecord[]): Map<string, RawRecord> {
  const paid = orders.filter(isPaid);
  const claimed = new Set<string>();
  const matched = new Map<string, RawRecord>();
  const claim = (root: Account, order: RawRecord | undefined) => {
    if (!order) return;
    claimed.add(order.externalId);
    matched.set(root.id, order);
  };
  for (const chain of chains) claim(chain[0] as Account, namedOrder(chain, paid, claimed));
  const unmatched = chains
    .map((chain) => chain[0] as Account)
    .filter((root) => !matched.has(root.id))
    .sort((a, b) => timeOf(a.startedAt) - timeOf(b.startedAt));
  for (const root of unmatched) claim(root, latestBefore(root, paid, claimed));
  return matched;
}
