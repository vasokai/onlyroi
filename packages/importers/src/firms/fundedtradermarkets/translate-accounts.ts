import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toIso, toNumber } from '../../shared';
import { fundedTraderMarketsMeta } from './meta';

const FIRM = fundedTraderMarketsMeta.slug;

// Only UPGRADED was seen on a real account; the other words are assumed, with the dates as a fallback.
const STATUSES: Record<string, AccountStatus> = {
  ACTIVE: 'active',
  UPGRADED: 'passed',
  PASSED: 'passed',
  BREACHED: 'failed',
  FAILED: 'failed',
};

function statusOf(data: JsonObject): AccountStatus {
  const known = STATUSES[String(data.status).toUpperCase()];
  if (known) return known;
  if (toIso(data.breachedAt)) return 'failed';
  return toIso(data.passedAt) ? 'passed' : 'active';
}

// Labels read "2-Step Plus P1 - MetaTrader 5"; a funded account is told apart by its type.
export function phaseOf(accountType: string, label: string): Phase {
  if (/funded/i.test(accountType)) return 'funded';
  if (/\bP3\b/.test(label)) return 'phase3';
  return /\bP2\b/.test(label) ? 'phase2' : 'phase1';
}

function endedAt(data: JsonObject, status: AccountStatus): string | null {
  if (status === 'passed') return toIso(data.passedAt);
  return status === 'failed' ? toIso(data.breachedAt) : null;
}

export function toAccount(externalId: string, data: JsonObject): Account {
  const status = statusOf(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: phaseOf(String(data.accountType ?? ''), String(data['program.label'] ?? '')),
    status,
    failReason: status === 'failed' ? 'Breached' : null,
    startedAt: toIso(data.createdAt),
    endedAt: endedAt(data, status),
    size: toNumber(data['program.startingBalance']) ?? 0,
    balance: toNumber(data['metrics.currentBalance']),
    nextAccountId: null,
  };
}
