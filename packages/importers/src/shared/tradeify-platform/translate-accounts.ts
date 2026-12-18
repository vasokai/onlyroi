import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '..';
const STATUSES: Record<string, AccountStatus> = { ACTIVE: 'active', UPGRADED: 'passed', BREACHED: 'failed' };
const FAIL_REASONS: Record<string, string> = {
  MaxDrawdownBreached: 'Max drawdown',
  MaxDailyDrawdownBreached: 'Daily drawdown',
  InactivityBreached: 'Inactivity',
};

export function phaseOf(label: string): Phase {
  if (label.includes('Funded')) return 'funded';
  return label.includes('Phase II') ? 'phase2' : 'phase1';
}

export function sizeFromLabel(label: string): number | null {
  const match = /\$([\d,]+)/.exec(label);
  return match?.[1] ? toNumber(match[1].replaceAll(',', '')) : null;
}

function failReason(data: JsonObject, status: AccountStatus): string | null {
  if (status !== 'failed') return null;
  const reason = toText(data['account.breachReason']);
  return reason ? (FAIL_REASONS[reason] ?? reason) : 'Breached';
}

function endedAt(data: JsonObject, status: AccountStatus): string | null {
  if (status === 'passed') return toIso(data['account.passedAt']);
  return status === 'failed' ? toIso(data['account.breachedAt']) : null;
}

export function toAccount(firm: string, externalId: string, data: JsonObject): Account {
  const status = STATUSES[String(data.status)] ?? 'active';
  const label = String(data.label ?? '');
  return {
    id: entityId(firm, externalId),
    firm,
    externalId,
    phase: phaseOf(label),
    status,
    failReason: failReason(data, status),
    startedAt: toIso(data['account.startDate']),
    endedAt: endedAt(data, status),
    size:
      toNumber(data['account.programDetails.fundingBalance']) ??
      toNumber(data['statistics.startingBalance']) ??
      sizeFromLabel(label) ??
      0,
    balance: toNumber(data['statistics.currentBalance']),
    nextAccountId: null,
  };
}
