import type { Phase } from '@onlyroi/core';
import type { ChallengeRow } from './challenge-rows';

export type ChallengeOutcome =
  | { kind: 'running'; phase: Phase }
  /** Money came back; `running` while its funded account is still open. */
  | { kind: 'paid'; running: boolean }
  /** Reached funded with no payout; `running` while that may still change. */
  | { kind: 'funded'; running: boolean }
  | { kind: 'lost'; phase: Phase }
  | { kind: 'unlinked' };

/** How a challenge stands in one phrase: what it paid comes first, then whether it is still being traded. */
export function challengeOutcome(row: ChallengeRow): ChallengeOutcome {
  const open = row.steps.findLast((step) => step.account.status === 'active');
  if (row.paidOut > 0) return { kind: 'paid', running: open !== undefined };
  if (open)
    return open.account.phase === 'funded'
      ? { kind: 'funded', running: true }
      : { kind: 'running', phase: open.account.phase };
  if (row.furthest === null) return { kind: 'unlinked' };
  return row.furthest === 'funded' ? { kind: 'funded', running: false } : { kind: 'lost', phase: row.furthest };
}
