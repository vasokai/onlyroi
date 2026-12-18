import { entityId, type Account, type Challenge } from '@onlyroi/core';
import type { JsonObject } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import { toNumber, toText } from '../../shared';
import { orderDateIso } from './dates';
import { fundednextMeta } from './meta';

const FIRM = fundednextMeta.slug;

const PURCHASE = 'Account Purchase';
// Only status 1 ("Approved") was seen; other values may be unpaid or refunded.
const APPROVED_ORDER = 1;
const PROGRAM_FAMILY = /^(.*?)\s+(?:Challenge P\d|FundedNext Account)\b/;

export function purchasesByLogin(orders: readonly RawRecord[]): Map<string, JsonObject> {
  const purchases = new Map<string, JsonObject>();
  for (const { data } of orders) {
    const login = toText(data.login);
    const approved = data.payments_for === PURCHASE && toNumber(data.status) === APPROVED_ORDER;
    if (login && approved && !purchases.has(login)) purchases.set(login, data);
  }
  return purchases;
}

function programName(title: string | null, size: number): string {
  const family = title ? (PROGRAM_FAMILY.exec(title)?.[1] ?? title) : fundednextMeta.name;
  return `${family} $${size.toLocaleString('en-US')}`;
}

export function toChallenge(
  chain: readonly Account[],
  rawById: ReadonlyMap<string, JsonObject>,
  purchases: ReadonlyMap<string, JsonObject>,
): Challenge {
  const root = chain[0] as Account;
  const raw = rawById.get(root.externalId) ?? {};
  const order = root.phase === 'phase1' ? purchases.get(root.externalId) : undefined;
  const fee = order ? toNumber(order.paid_amount) : null;
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: programName(toText(raw['plan.title']) ?? toText(order?.funding_package), root.size),
    size: root.size,
    purchasedAt: (order ? orderDateIso(order.created_at) : null) ?? root.startedAt,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}
