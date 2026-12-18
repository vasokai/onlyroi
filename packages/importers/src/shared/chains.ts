import type { Account } from '@onlyroi/core';

/** Follows nextAccountId from each account nobody points at: one chain per purchase. */
export function accountChains(accounts: readonly Account[]): Account[][] {
  const byId = new Map(accounts.map((account) => [account.id, account]));
  const children = new Set(accounts.flatMap((account) => (account.nextAccountId ? [account.nextAccountId] : [])));
  return accounts
    .filter((account) => !children.has(account.id))
    .map((root) => {
      const chain: Account[] = [];
      const seen = new Set<string>();
      for (let current: Account | undefined = root; current && !seen.has(current.id);) {
        chain.push(current);
        seen.add(current.id);
        current = current.nextAccountId ? byId.get(current.nextAccountId) : undefined;
      }
      return chain;
    });
}
