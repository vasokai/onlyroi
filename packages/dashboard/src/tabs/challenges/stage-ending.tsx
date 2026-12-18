import type { Account } from '@onlyroi/core';
import { Badge } from '@onlyroi/ui';
import { COPY } from '../../copy';

/** How a stage ended, in words: live, passed, or the reason it failed. Never red. */
export function StageEnding({ account }: { account: Account }) {
  if (account.status === 'active') return <Badge tone="accent">{COPY.accountStatuses.active}</Badge>;
  if (account.status === 'passed') return <span className="text-xs text-gain">{COPY.accountStatuses.passed}</span>;
  return <span className="text-xs text-ink-muted">{account.failReason ?? COPY.accountStatuses.failed}</span>;
}
