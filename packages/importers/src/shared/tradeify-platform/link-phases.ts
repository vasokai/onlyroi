import type { Account, Phase } from '@onlyroi/core';

const PREVIOUS: Partial<Record<Phase, Phase>> = { phase2: 'phase1', funded: 'phase2' };

const timeOf = (iso: string | null) => (iso === null ? Number.NaN : Date.parse(iso));

function parentOf(
  child: Account,
  accounts: readonly Account[],
  claimed: ReadonlySet<string>,
  slackMs: number,
): Account | undefined {
  const start = timeOf(child.startedAt) + slackMs;
  let best: Account | undefined;
  for (const candidate of accounts) {
    const passed = timeOf(candidate.endedAt);
    if (candidate.phase !== PREVIOUS[child.phase] || candidate.status !== 'passed') continue;
    if (claimed.has(candidate.id) || candidate.size !== child.size || !(passed <= start)) continue;
    if (!best || passed > timeOf(best.endedAt)) best = candidate;
  }
  return best;
}

// The API names no parent account; the next phase opens a minute or two after `passedAt`,
// so each child takes the unclaimed passed account of the previous phase that passed last before it started.
// `slackMs` is for a firm that gives both moments as days, where the pass can read as later than the start.
export function linkPhases(accounts: readonly Account[], slackMs = 0): Account[] {
  const children = accounts
    .filter((account) => PREVIOUS[account.phase] !== undefined && account.startedAt !== null)
    .sort((a, b) => timeOf(a.startedAt) - timeOf(b.startedAt));
  const next = new Map<string, string>();
  const claimed = new Set<string>();
  for (const child of children) {
    const parent = parentOf(child, accounts, claimed, slackMs);
    if (!parent) continue;
    claimed.add(parent.id);
    next.set(parent.id, child.id);
  }
  return accounts.map((account) => ({ ...account, nextAccountId: next.get(account.id) ?? null }));
}
