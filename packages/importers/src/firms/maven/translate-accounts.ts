import { entityId, type Account, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '../../shared';
import { ACTIVE_STATUS } from './fields';
import { mavenMeta } from './meta';
import { fromCents } from './money';

const FIRM = mavenMeta.slug;
const PHASES: Record<number, Phase> = { 1: 'phase1', 2: 'phase2', 3: 'phase3' };

// An account that was replaced had passed its phase, and one that has ended any other way was lost.
function statusOf(data: JsonObject): Account['status'] {
  if (toText(data.replacedByTraderAccountId)) return 'passed';
  return data.status === undefined || data.status === ACTIVE_STATUS ? 'active' : 'failed';
}

export function toAccount(externalId: string, data: JsonObject): Account {
  const next = toText(data.replacedByTraderAccountId);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: data.funded === true ? 'funded' : (PHASES[toNumber(data.phaseNumber) ?? 1] ?? 'phase1'),
    status: statusOf(data),
    failReason: null,
    startedAt: toIso(data.startDate) ?? toIso(data.createdAt),
    endedAt: toIso(data.endDate),
    size: fromCents(data.initialDeposit) ?? 0,
    balance: fromCents(data.balance),
    nextAccountId: next ? entityId(FIRM, next) : null,
  };
}
