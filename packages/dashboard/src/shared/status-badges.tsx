import type { AccountStatus, PayoutStatus } from '@onlyroi/core';
import { Badge, type BadgeTone } from '@onlyroi/ui';
import { COPY } from '../copy';

const ACCOUNT_TONES: Record<AccountStatus, BadgeTone> = { active: 'accent', passed: 'gain', failed: 'loss' };
const PAYOUT_TONES: Record<PayoutStatus, BadgeTone> = { approved: 'gain', processing: 'accent', rejected: 'loss' };

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return <Badge tone={ACCOUNT_TONES[status]}>{COPY.accountStatuses[status]}</Badge>;
}

export function PayoutStatusBadge({ status }: { status: PayoutStatus }) {
  return <Badge tone={PAYOUT_TONES[status]}>{COPY.payoutStatuses[status]}</Badge>;
}
