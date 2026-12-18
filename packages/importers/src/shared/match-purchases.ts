import type { Account } from '@onlyroi/core';

/** What a purchase must say for an account to be tied to it when the firm does not tie them itself. */
export interface DatedPurchase {
  externalId: string;
  size: number;
  purchasedAt: string | null;
}

interface MatchOptions {
  /** How long after an account's stated start its payment may fall, for a firm that gives the start as a day. */
  startSlackMs?: number;
}

const timeOf = (iso: string | null) => (iso === null ? Number.NaN : Date.parse(iso));

function latest<P extends DatedPurchase>(purchases: readonly P[]): P | undefined {
  return purchases.reduce<P | undefined>(
    (best, purchase) => (!best || timeOf(purchase.purchasedAt) > timeOf(best.purchasedAt) ? purchase : best),
    undefined,
  );
}

/**
 * For a firm that does not say which purchase an account came from: each chain takes the unclaimed purchase
 * of its size that was paid last before its first account started. A chain with no start date goes last and
 * takes what is left of its size. Keyed by the first account's id.
 */
export function matchPurchases<P extends DatedPurchase>(
  chains: readonly Account[][],
  purchases: readonly P[],
  { startSlackMs = 0 }: MatchOptions = {},
): Map<string, P> {
  const roots = chains.flatMap((chain) => (chain[0] ? [chain[0]] : []));
  const dated = roots
    .filter((root) => root.startedAt !== null)
    .sort((a, b) => timeOf(a.startedAt) - timeOf(b.startedAt));
  const undated = roots.filter((root) => root.startedAt === null);
  const matched = new Map<string, P>();
  const claimed = new Set<string>();
  for (const root of [...dated, ...undated]) {
    const limit = root.startedAt === null ? Infinity : timeOf(root.startedAt) + startSlackMs;
    const purchase = latest(
      purchases.filter(
        (item) => !claimed.has(item.externalId) && item.size === root.size && timeOf(item.purchasedAt) <= limit,
      ),
    );
    if (!purchase) continue;
    claimed.add(purchase.externalId);
    matched.set(root.id, purchase);
  }
  return matched;
}
