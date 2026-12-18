import { entityId, type Account, type AccountStatus, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import { toNumber, toTextList } from '../../shared';
import { toUtcIso } from './dates';
import { e8marketsMeta } from './meta';

const FIRM = e8marketsMeta.slug;

const STATUSES: Record<string, AccountStatus> = { active: 'active', completed: 'passed', failed: 'failed' };
const PHASES: Record<string, Phase> = { phase1: 'phase1', phase2: 'phase2', phase3: 'phase3', funded: 'funded' };
const FAIL_REASONS: Record<string, string> = {
  max_total_drawdown: 'Max drawdown',
  max_daily_drawdown: 'Daily drawdown',
};

const readable = (code: string) => code.charAt(0).toUpperCase() + code.slice(1).replaceAll('_', ' ');

function failReason(data: JsonObject, status: AccountStatus): string | null {
  if (status !== 'failed') return null;
  const reasons = toTextList(data.fail_reasons).map((code) => FAIL_REASONS[code] ?? readable(code));
  return reasons.length > 0 ? reasons.join(', ') : 'Failed';
}

export function toAccount(externalId: string, data: JsonObject): Account {
  const status = STATUSES[String(data.state)] ?? 'active';
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: PHASES[String(data.account_subtype_name)] ?? 'phase1',
    status,
    failReason: failReason(data, status),
    startedAt: toUtcIso(data.start_datetime) ?? toUtcIso(data.created_at),
    endedAt: status === 'active' ? null : (toUtcIso(data.close_datetime) ?? toUtcIso(data.end_datetime)),
    size: toNumber(data.initial_deposit) ?? 0,
    balance: toNumber(data.balance),
    nextAccountId: null,
  };
}
