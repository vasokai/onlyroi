import { PHASES, type Account } from '@onlyroi/core';

const rank = (account: Account) => PHASES.indexOf(account.phase);
const timeOf = (iso: string | null) => (iso === null ? Number.NaN : Date.parse(iso));

function parentOf(
  child: Account,
  accounts: readonly Account[],
  programs: ReadonlyMap<string, string>,
  claimed: ReadonlySet<string>,
): Account | undefined {
  const start = timeOf(child.startedAt);
  let best: Account | undefined;
  for (const candidate of accounts) {
    const passed = timeOf(candidate.endedAt);
    if (candidate.status !== 'passed' || rank(candidate) >= rank(child) || claimed.has(candidate.id)) continue;
    if (candidate.size !== child.size || programs.get(candidate.id) !== programs.get(child.id)) continue;
    if (!(passed <= start)) continue;
    if (!best || passed > timeOf(best.endedAt)) best = candidate;
  }
  return best;
}

// E8 names no parent account. A later phase takes the unclaimed passed account of an earlier phase,
// same program and size, that closed last before it started; a program may go from phase 1 straight to funded.
export function linkPhases(accounts: readonly Account[], programs: ReadonlyMap<string, string>): Account[] {
  const children = accounts
    .filter((account) => rank(account) > 0 && account.startedAt !== null)
    .sort((a, b) => timeOf(a.startedAt) - timeOf(b.startedAt));
  const next = new Map<string, string>();
  const claimed = new Set<string>();
  for (const child of children) {
    const parent = parentOf(child, accounts, programs, claimed);
    if (!parent) continue;
    claimed.add(parent.id);
    next.set(parent.id, child.id);
  }
  return accounts.map((account) => ({ ...account, nextAccountId: next.get(account.id) ?? null }));
}
