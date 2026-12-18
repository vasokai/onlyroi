import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { toNumber, toText, toTextList } from '../../shared/values';
import { FIRM } from './meta';
import { lookup, utcIso } from './values';

const PHASES: Record<string, Phase> = { 'Phase 1': 'phase1', 'Phase 2': 'phase2', Qualified: 'funded' };
const STATUSES: Record<string, AccountStatus> = {
  Success: 'passed',
  Failed: 'failed',
  'Time Expired': 'failed',
  'In Progress': 'active',
};
const FAIL_REASONS: Record<string, string> = {
  'Max daily loss': 'Daily drawdown',
  'Max overall loss': 'Max drawdown',
};

export interface AccountLinks {
  lastCloseByAccount: ReadonlyMap<string, string>;
  successorLogin(data: JsonObject): string | null;
}

export function isChallengeAccount(data: JsonObject): boolean {
  return lookup(PHASES, data.stage) !== undefined;
}

function failReason(data: JsonObject, status: AccountStatus): string | null {
  if (status !== 'failed') return null;
  if (data.progress === 'Time Expired') return 'Time expired';
  const names = toTextList(data.breaches).map((name) => FAIL_REASONS[name] ?? name);
  return names.length ? names.join(', ') : 'Rule breach';
}

export function successorResolver(records: readonly RawRecord[]): AccountLinks['successorLogin'] {
  const logins = new Set(records.map((record) => record.externalId));
  const loginById = new Map(
    records.flatMap((record) => {
      const id = toText(record.data.id);
      return id ? [[id, record.externalId] as const] : [];
    }),
  );
  return (data) => {
    const login = toText(data.successor_login);
    if (login && logins.has(login)) return login;
    const id = toText(data.successor_id);
    if (!id) return null;
    return loginById.get(id) ?? (logins.has(id) ? id : null);
  };
}

export function toAccount(record: RawRecord, links: AccountLinks): Account {
  const { externalId, data } = record;
  const id = entityId(FIRM, externalId);
  const status = lookup(STATUSES, data.progress) ?? 'active';
  const next = links.successorLogin(data);
  return {
    id,
    firm: FIRM,
    externalId,
    phase: lookup(PHASES, data.stage) ?? 'phase1',
    status,
    failReason: failReason(data, status),
    startedAt: utcIso(data.start_date),
    // `breached_at` holds a balance snapshot rather than a date, so the last trade's close stands in.
    endedAt: status === 'active' ? null : (links.lastCloseByAccount.get(id) ?? null),
    size: toNumber(data.account_size) ?? 0,
    balance: toNumber(data.balance),
    nextAccountId: next ? entityId(FIRM, next) : null,
  };
}
