import { entityId, type Account } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber } from '../../shared';
import { endedAtOf, failReasonOf, nextAccountOf, phaseOf, sizeOf, startedAtOf, statusOf } from './account-data';
import { myfundedperpsMeta } from './meta';
import type { Purchase } from './purchases';

const FIRM = myfundedperpsMeta.slug;

export function toAccount(
  externalId: string,
  data: JsonObject,
  purchase: Purchase | undefined,
  lastClosedAt: string | undefined,
): Account {
  const status = statusOf(data);
  const next = nextAccountOf(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: phaseOf(data),
    status,
    failReason: status === 'failed' ? failReasonOf(data) : null,
    startedAt: startedAtOf(data) ?? purchase?.purchasedAt ?? null,
    // An older account may lack its pass or fail date; the last closed trade is the nearest figure.
    endedAt: status === 'active' ? null : (endedAtOf(data) ?? lastClosedAt ?? null),
    size: sizeOf(data) ?? purchase?.size ?? 0,
    balance: toNumber(data.balance),
    nextAccountId: next ? entityId(FIRM, next) : null,
  };
}
