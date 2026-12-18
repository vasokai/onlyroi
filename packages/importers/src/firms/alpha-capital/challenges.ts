import { entityId, type Account, type Challenge } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { ofKind } from '../../shared/records';
import { toIso, toNumber, toText } from '../../shared/values';
import { FIRM } from './meta';

// A paid transaction names the Phase 1 login it created; pending rows carry no login.
export function paidOrdersByLogin(records: readonly RawRecord[]): Map<string, JsonObject> {
  const orders = new Map<string, JsonObject>();
  for (const { data } of ofKind(records, 'order')) {
    const login = toText(data.account_login_id);
    if (data.payment_status === 'succeeded' && login && !orders.has(login)) orders.set(login, data);
  }
  return orders;
}

function programName(plan: string | null, size: number): string {
  return `${plan ?? ''} $${size.toLocaleString('en-US')}`.trim();
}

export function toChallenge(
  chain: readonly Account[],
  rawByLogin: ReadonlyMap<string, JsonObject>,
  orders: ReadonlyMap<string, JsonObject>,
): Challenge {
  const root = chain[0] as Account;
  const order = orders.get(root.externalId);
  const fee = order ? toNumber(order.amount_value) : null;
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: programName(toText(order?.plan) ?? toText(rawByLogin.get(root.externalId)?.plan_type), root.size),
    size: root.size,
    purchasedAt: order ? toIso(order.purchase_date) : null,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}
