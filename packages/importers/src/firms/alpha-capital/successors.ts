import type { Account, Phase } from '@onlyroi/core';

const NEXT_PHASE: Partial<Record<Phase, Phase>> = { phase1: 'phase2', phase2: 'funded' };

function byStart(a: Account, b: Account): number {
  return (a.startedAt ?? '').localeCompare(b.startedAt ?? '');
}

function earliestUnclaimed(accounts: readonly Account[], passed: Account, claimed: ReadonlySet<string>) {
  const phase = NEXT_PHASE[passed.phase];
  return accounts
    .filter(
      (candidate) =>
        candidate.phase === phase &&
        candidate.size === passed.size &&
        !claimed.has(candidate.id) &&
        (candidate.startedAt ?? '') >= (passed.startedAt ?? ''),
    )
    .sort(byStart)[0];
}

// Fallback for a passed account with no `succeeding_account`: pair it with the earliest unclaimed
// next-phase account of the same size that started after it.
export function linkByStartOrder(accounts: readonly Account[]): Account[] {
  const claimed = new Set(accounts.flatMap((account) => (account.nextAccountId ? [account.nextAccountId] : [])));
  const links = new Map<string, string>();
  const orphans = accounts.filter((account) => account.status === 'passed' && !account.nextAccountId).sort(byStart);
  for (const passed of orphans) {
    const match = earliestUnclaimed(accounts, passed, claimed);
    if (!match) continue;
    claimed.add(match.id);
    links.set(passed.id, match.id);
  }
  return accounts.map((account) => {
    const next = links.get(account.id);
    return next ? { ...account, nextAccountId: next } : account;
  });
}
