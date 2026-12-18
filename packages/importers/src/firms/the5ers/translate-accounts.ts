import { entityId, type Account, type AccountStatus } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber } from '../../shared';
import { the5ersMeta } from './meta';

const FIRM = the5ersMeta.slug;

// ASSUMED, never seen on a real account: `disabled` is how an ended account reads, and nothing says why it ended.
const STATUSES: Record<string, AccountStatus> = { disabled: 'failed', 'reached-target': 'passed' };

export function toAccount(externalId: string, data: JsonObject): Account {
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: data.type === 'funded' ? 'funded' : 'phase1',
    status: STATUSES[String(data.status)] ?? 'active',
    failReason: null,
    startedAt: toIso(data.createdAt),
    endedAt: null,
    // The account row carries no size; the purchase does, and the two are not linked yet.
    size: 0,
    balance: toNumber(data.balance),
    nextAccountId: null,
  };
}
