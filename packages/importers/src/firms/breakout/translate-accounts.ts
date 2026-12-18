import { entityId, type Account, type AccountStatus, type Challenge, type Phase } from '@onlyroi/core';
import { isJsonObject, type JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { accountChains, toIso, toNumber, toText } from '../../shared';
import { plainCode } from './account-code';
import { FIRM } from './meta';
import { BREACHED, PASSED } from './statuses';

const PHASES: readonly Phase[] = ['phase1', 'phase2', 'phase3'];
const FUNDED_TYPE = 'FUNDED';
const FAIL_REASON = 'Breached';

const idOf = (code: string) => entityId(FIRM, plainCode(code));
const orderOf = (data: JsonObject) => (isJsonObject(data.order) ? data.order : null);

function statusOf(data: JsonObject): AccountStatus {
  const raw = toText(data.status) ?? toText(data.accountStatus);
  if (raw === BREACHED) return 'failed';
  return raw === PASSED ? 'passed' : 'active';
}

function phaseOf(data: JsonObject): Phase {
  if (data.funded === true || data.accountType === FUNDED_TYPE) return 'funded';
  return PHASES[(toNumber(data.accountPhase) ?? 1) - 1] ?? 'phase1';
}

function toAccount({ externalId, data }: RawRecord): Account {
  const status = statusOf(data);
  return {
    id: idOf(externalId),
    firm: FIRM,
    externalId,
    phase: phaseOf(data),
    status,
    failReason: status === 'failed' ? FAIL_REASON : null,
    startedAt: toIso(data.dateCreated) ?? toIso(data.date),
    // The firm gives no closing date for an account.
    endedAt: null,
    size: toNumber(data['accountMetrics.startingBalance']) ?? toNumber(orderOf(data)?.productSize) ?? 0,
    balance: toNumber(data['accountMetrics.currentBalance']),
    nextAccountId: null,
  };
}

export function toAccounts(records: readonly RawRecord[]): Account[] {
  const next = new Map<string, string>();
  for (const { externalId, data } of records) {
    const previous = toText(data.previousTradingAccountCode);
    if (previous) next.set(idOf(previous), idOf(externalId));
  }
  return records.map(toAccount).map((account) => ({ ...account, nextAccountId: next.get(account.id) ?? null }));
}

function toChallenge(chain: readonly Account[], orders: ReadonlyMap<string, JsonObject>): Challenge | null {
  const root = chain[0];
  if (!root) return null;
  const order = chain.map((account) => orders.get(account.id)).find((found) => found !== undefined);
  const fee = toNumber(order?.total);
  const name = toText(order?.productName);
  const size = `$${root.size.toLocaleString('en-US')}`;
  const externalId = toText(order?.id) ?? root.externalId;
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    program: name ? `${name} ${size}` : size,
    size: root.size,
    purchasedAt: toIso(order?.dateCreated) ?? root.startedAt,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}

/** One challenge per chain of accounts, priced by the paid order the firm lists on the account itself. */
export function toChallenges(accounts: readonly Account[], records: readonly RawRecord[]): Challenge[] {
  const orders = new Map<string, JsonObject>();
  for (const { externalId, data } of records) {
    const order = orderOf(data);
    if (order) orders.set(idOf(externalId), order);
  }
  return accountChains(accounts).flatMap((chain) => toChallenge(chain, orders) ?? []);
}
