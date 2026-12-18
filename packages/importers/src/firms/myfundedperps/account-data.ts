import type { AccountStatus, Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '../../shared';

// Read from `dashboard:getDashboardCore` on 10 Dec 2026: status `passed` | `failed`, stage `evaluation` | `funded`.
const STATUSES: Record<string, AccountStatus> = { passed: 'passed', failed: 'failed' };

export function accountNumberOf(data: JsonObject): string | null {
  return toText(data.accountNumber);
}

export function phaseOf(data: JsonObject): Phase {
  return String(data.stage).toLowerCase() === 'funded' ? 'funded' : 'phase1';
}

export function statusOf(data: JsonObject): AccountStatus {
  return STATUSES[String(data.status).toLowerCase()] ?? 'active';
}

// Payouts are only asked for here: the firm answers a server error for any other account.
export function paysOut(data: JsonObject): boolean {
  return phaseOf(data) === 'funded' && statusOf(data) === 'active';
}

export function startedAtOf(data: JsonObject): string | null {
  return toIso(data.createdAt);
}

export function endedAtOf(data: JsonObject): string | null {
  return toIso(data.passedAt) ?? toIso(data.failedAt);
}

export function sizeOf(data: JsonObject): number | null {
  return toNumber(data.startingBalance);
}

export function programOf(data: JsonObject): string | null {
  return toText(data.name);
}

export function failReasonOf(data: JsonObject): string | null {
  return toText(data.failureReason);
}

export function nextAccountOf(data: JsonObject): string | null {
  return toText(data.fundedAccountId);
}
