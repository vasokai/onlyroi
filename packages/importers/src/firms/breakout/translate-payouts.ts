import { entityId, type Payout, type PayoutStatus } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toIso, toNumber, toText } from '../../shared';
import { plainCode } from './account-code';
import { FIRM } from './meta';
import { PAID_PAYOUTS, REJECTED_PAYOUTS } from './statuses';

function payoutStatus(raw: string): PayoutStatus {
  if (PAID_PAYOUTS.includes(raw)) return 'approved';
  return REJECTED_PAYOUTS.includes(raw) ? 'rejected' : 'processing';
}

// `account` is the code the history table prints, and `amount` the trader's own money.
export function toPayout({ externalId, data }: RawRecord, accountIds: ReadonlySet<string>): Payout {
  const account = toText(data.account);
  const accountId = account ? entityId(FIRM, plainCode(account)) : null;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    accountId: accountId && accountIds.has(accountId) ? accountId : null,
    requestedAt: toIso(data.dateCreated),
    status: payoutStatus(String(data.status).toUpperCase()),
    listedAmount: Math.max(0, toNumber(data.amount) ?? 0),
    traderShare: 1,
  };
}
