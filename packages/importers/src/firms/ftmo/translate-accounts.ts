import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toText } from '../../shared';
import { ftmoMeta } from './meta';
import { readMoney } from './money';

const FIRM = ftmoMeta.slug;
const PHASES: Record<string, Phase> = { challenge: 'phase1', verification: 'phase2' };

// A type not listed here is read from the firm's own wording.
export function phaseOf(type: string): Phase {
  const known = PHASES[type];
  if (known) return known;
  return /ftmo|funded/i.test(type) ? 'funded' : 'phase1';
}

export function statusOf(data: JsonObject): AccountStatus {
  if (data.status !== 'ended') return 'active';
  return data.result === 'passed' ? 'passed' : 'failed';
}

// "ignored" is a step that ended without a pass or a breach: never traded on, or left to run out.
function failReason(data: JsonObject, status: AccountStatus): string | null {
  if (status !== 'failed') return null;
  return data.result === 'ignored' ? 'Not continued' : null;
}

export function toAccount(externalId: string, data: JsonObject): Account {
  const status = statusOf(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: phaseOf(toText(data['info.accountStageType']) ?? String(data.type ?? '')),
    status,
    failReason: failReason(data, status),
    startedAt: toIso(data['info.accountStart']),
    endedAt: status === 'active' ? null : (toIso(data['info.accountEnd']) ?? toIso(data.end)),
    size: readMoney(data, 'info.initialBalance') ?? readMoney(data, 'initialBalance') ?? 0,
    balance: readMoney(data, 'statistics.balance') ?? readMoney(data, 'balance'),
    nextAccountId: null,
  };
}
