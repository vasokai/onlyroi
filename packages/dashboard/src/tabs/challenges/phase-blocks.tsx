import type { AccountStatus, Phase } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import type { ChallengeRow } from './challenge-rows';

const LOOKS: Record<AccountStatus, string> = {
  active: 'inset-ring-2 inset-ring-accent',
  passed: 'bg-gain/45',
  failed: 'bg-white/12',
};

const look = (phase: Phase, status: AccountStatus) =>
  phase === 'funded' && status === 'passed' ? 'bg-gain' : LOOKS[status];

/** A challenge's accounts as small blocks, for a list row; the row's own label says the rest. */
export function PhaseBlocks({ row }: { row: ChallengeRow }) {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {row.steps.map(({ account }) => (
        <span key={account.id} className={cn('h-1.5 w-3.5 rounded-[2px]', look(account.phase, account.status))} />
      ))}
    </span>
  );
}
