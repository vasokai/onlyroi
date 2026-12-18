import type { Account, Phase } from '@onlyroi/core';

const PHASE_STEPS: ReadonlyArray<readonly [Phase, Phase]> = [
  ['phase1', 'phase2'],
  ['phase2', 'funded'],
];

function compareTimes(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a < b ? -1 : 1;
}

function linksForSize(accounts: readonly Account[], links: Map<string, string>) {
  for (const [phase, following] of PHASE_STEPS) {
    const passed = accounts
      .filter((account) => account.phase === phase && account.status === 'passed')
      .sort((a, b) => compareTimes(a.endedAt, b.endedAt));
    const successors = accounts
      .filter((account) => account.phase === following)
      .sort((a, b) => compareTimes(a.startedAt, b.startedAt));
    passed.forEach((account, index) => {
      const successor = successors[index];
      if (successor) links.set(account.id, successor.id);
    });
  }
}

// The API exposes no phase link (`parent_account_id` is always null), so each size's passes
// are zipped with the next phase's accounts in time order.
export function linkPhases(accounts: readonly Account[]): Account[] {
  const links = new Map<string, string>();
  for (const size of new Set(accounts.map((account) => account.size))) {
    linksForSize(
      accounts.filter((account) => account.size === size),
      links,
    );
  }
  return accounts.map((account) => ({ ...account, nextAccountId: links.get(account.id) ?? null }));
}
