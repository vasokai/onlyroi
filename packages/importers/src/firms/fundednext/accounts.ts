import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toText } from '../../shared';
import { unixSecondsIso, wallClockIso } from './dates';
import { fundednextMeta } from './meta';

const FIRM = fundednextMeta.slug;

const PHASES: Record<string, Phase> = {
  'Evaluation P1': 'phase1',
  'Evaluation P2': 'phase2',
  'Evaluation Real': 'funded',
};
const PASSED_REASON = 'Profit Target Reached';
const FAIL_REASONS: Record<string, string> = {
  'Daily Loss Limit': 'Daily drawdown',
  'Monthly Loss Limit': 'Monthly loss limit',
};

export function isChallengeAccount(data: JsonObject): boolean {
  return Object.hasOwn(PHASES, String(data['plan.type']));
}

// `breached` is 1 on passed accounts too; only the reason tells a pass from a breach.
function statusOf(data: JsonObject): AccountStatus {
  if (data.list_type === 'active') return 'active';
  return data.list_type === 'inactive' && data.breachedby === PASSED_REASON ? 'passed' : 'failed';
}

function failReason(data: JsonObject, status: AccountStatus): string | null {
  if (status !== 'failed') return null;
  const reason = toText(data.breachedby);
  return reason ? (FAIL_REASONS[reason] ?? reason) : 'Closed';
}

export function toAccount(externalId: string, data: JsonObject): Account {
  const status = statusOf(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: PHASES[String(data['plan.type'])] ?? 'phase1',
    status,
    failReason: failReason(data, status),
    startedAt: wallClockIso(data.cycle_started_at),
    // There is no end field; the last trade's close is the nearest thing to one.
    endedAt: status === 'active' ? null : unixSecondsIso(data.last_close_time),
    size: toNumber(data.starting_balance) ?? 0,
    balance: toNumber(data.balance),
    nextAccountId: null,
  };
}
