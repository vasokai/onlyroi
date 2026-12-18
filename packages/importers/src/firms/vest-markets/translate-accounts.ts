import { entityId, type Account, type AccountStatus, type Challenge, type Phase } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { toIso, toNumber, toText } from '../../shared';
import { ACCOUNT_LISTS } from './fields';
import { FIRM } from './meta';

// Undocumented codes: 4 and 5 ended in a breach (5 on the one daily-loss plan), 6 passed and was promoted.
const FAIL_REASONS: Record<string, string> = { '4': 'Max drawdown', '5': 'Daily loss limit' };
const PASSED = '6';
const PHASES: readonly Phase[] = ['phase1', 'phase2', 'phase3'];
const PROMOTION_ORIGIN = 'eval_promotion';

export interface Purchase {
  challenge: Challenge;
  accounts: Account[];
}

function failReason(data: JsonObject): string {
  const known = FAIL_REASONS[String(data.status)];
  if (known) return known;
  const equity = toNumber(data.final_equity);
  const floor = toNumber(data.max_drawdown_limit);
  return equity !== null && floor !== null && equity <= floor ? 'Max drawdown' : 'Failed';
}

function phaseOf(stage: number): Phase {
  return PHASES[stage - 1] ?? 'phase1';
}

function statusOf(data: JsonObject): AccountStatus {
  if (data.list === ACCOUNT_LISTS.active) return 'active';
  return String(data.status) === PASSED ? 'passed' : 'failed';
}

function baseAccount(externalId: string, data: JsonObject): Account {
  const status = statusOf(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    phase: phaseOf(toNumber(data.stage) ?? 1),
    status,
    failReason: status === 'failed' ? failReason(data) : null,
    startedAt: toIso(data.activated_at) ?? toIso(data.created_at),
    endedAt: status === 'active' ? null : toIso(data.finalized_at),
    size: toNumber(data.initial_capital) ?? 0,
    balance: toNumber(data.final_equity),
    nextAccountId: null,
  };
}

// Vest keeps one id from evaluation to funded and records no pass date; the first payout request stands in for it.
function evaluationSteps(funded: Account, steps: number, passedAt: string | null): Account[] {
  const ids = Array.from({ length: steps }, (_, index) => `${funded.externalId}:step${index + 1}`);
  return ids.map((externalId, index) => ({
    ...funded,
    id: entityId(FIRM, externalId),
    externalId,
    phase: phaseOf(index + 1),
    status: 'passed',
    failReason: null,
    startedAt: index === 0 ? funded.startedAt : null,
    endedAt: index === steps - 1 ? passedAt : null,
    balance: null,
    nextAccountId: entityId(FIRM, ids[index + 1] ?? funded.externalId),
  }));
}

function isFundedStage(data: JsonObject): boolean {
  return (toNumber(data.stage) ?? 1) > (toNumber(data.steps_total) ?? 1);
}

// A promotion has its own id, pointing back at the evaluation it came from.
function withPromotions(evaluation: Account, promotions: readonly RawRecord[]): Account[] {
  const later = promotions
    .map(({ externalId, data }) => {
      const account = baseAccount(externalId, data);
      return isFundedStage(data) ? { ...account, phase: 'funded' as const } : account;
    })
    .toSorted((a, b) => (a.startedAt ?? '').localeCompare(b.startedAt ?? ''));
  const chain = [evaluation, ...later];
  return chain.map((account, index) => ({ ...account, nextAccountId: chain[index + 1]?.id ?? null }));
}

function toAccounts({ externalId, data }: RawRecord, firstPayout: ReadonlyMap<string, string>): Account[] {
  const account = baseAccount(externalId, data);
  const stage = toNumber(data.stage) ?? 1;
  const steps = toNumber(data.steps_total) ?? 1;
  if (stage <= steps) return [account];
  const passedAt = firstPayout.get(account.id) ?? null;
  const funded: Account = { ...account, phase: 'funded', startedAt: passedAt ?? account.startedAt };
  return [...evaluationSteps(account, steps, passedAt), funded];
}

function programName(data: JsonObject, size: number): string {
  const segments = String(data.plan_name ?? '').split(' | ');
  const tier = segments.length > 1 ? segments.at(-1) : undefined;
  const steps = toNumber(data.steps_total) ?? 1;
  return [`${steps} Step`, tier, `$${size.toLocaleString('en-US')}`].filter(Boolean).join(' ');
}

// No purchase history exists: the fee is the catalog's list price, and an unpaid promotion is read as free.
function challengeFee(data: JsonObject): number | null {
  if (data.origin === PROMOTION_ORIGIN && data.paid === false) return 0;
  return toNumber(data.list_price);
}

function toPurchase(
  record: RawRecord,
  promotions: readonly RawRecord[],
  firstPayout: ReadonlyMap<string, string>,
): Purchase {
  const accounts =
    promotions.length > 0
      ? withPromotions(baseAccount(record.externalId, record.data), promotions)
      : toAccounts(record, firstPayout);
  const size = toNumber(record.data.initial_capital) ?? 0;
  const fee = challengeFee(record.data);
  return {
    accounts,
    challenge: {
      id: entityId(FIRM, record.externalId),
      firm: FIRM,
      externalId: record.externalId,
      program: programName(record.data, size),
      size,
      purchasedAt: toIso(record.data.created_at),
      fee,
      feeSource: fee === null ? 'unknown' : 'estimate',
      accountIds: accounts.map((account) => account.id),
    },
  };
}

/** One purchase per bought evaluation, with any account it was promoted to; a promotion is never a purchase. */
export function toPurchases(records: readonly RawRecord[], firstPayout: ReadonlyMap<string, string>): Purchase[] {
  const listed = new Set(records.map((record) => record.externalId));
  const rootOf = ({ externalId, data }: RawRecord) => {
    const root = toText(data.root_account_id);
    return root && root !== externalId && listed.has(root) ? root : null;
  };
  const promotions = new Map<string, RawRecord[]>();
  for (const record of records) {
    const root = rootOf(record);
    if (root) promotions.set(root, [...(promotions.get(root) ?? []), record]);
  }
  return records
    .filter((record) => !rootOf(record))
    .map((record) => toPurchase(record, promotions.get(record.externalId) ?? [], firstPayout));
}
