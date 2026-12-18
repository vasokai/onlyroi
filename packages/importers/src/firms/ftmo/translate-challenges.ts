import { entityId, type Account, type Challenge } from '@onlyroi/core';
import { ftmoMeta } from './meta';
import type { PaidOrder } from './orders';

const FIRM = ftmoMeta.slug;

/**
 * The purchase names the program in full. A challenge with no purchase tied to it is still named, from what
 * its first account says it is.
 */
export function chainChallenge(chain: readonly Account[], order: PaidOrder | undefined, line: string): Challenge {
  const root = chain[0] as Account;
  const fee = order?.fee ?? null;
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: order?.program || line,
    size: root.size,
    purchasedAt: order?.purchasedAt ?? null,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}

// A purchase no account could be tied to still cost its fee.
export function orderChallenge(order: PaidOrder): Challenge {
  return {
    id: entityId(FIRM, order.externalId),
    firm: FIRM,
    externalId: order.externalId,
    program: order.program,
    size: order.size,
    purchasedAt: order.purchasedAt,
    fee: order.fee,
    feeSource: order.fee === null ? 'unknown' : 'firm',
    accountIds: [],
  };
}
