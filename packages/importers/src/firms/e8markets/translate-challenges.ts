import { entityId, type Account, type Challenge } from '@onlyroi/core';
import type { RawRecord } from '../../contract/raw-record';
import { toNumber, toText } from '../../shared';
import { paidAt } from './match-orders';
import { e8marketsMeta } from './meta';

const FIRM = e8marketsMeta.slug;

const programOf = (order: RawRecord | undefined, fallback: string) =>
  toText(order?.data.item_description) ?? toText(order?.data['product.account_type']) ?? fallback;

export function toChallenge(chain: readonly Account[], order: RawRecord | undefined, accountType: string): Challenge {
  const root = chain[0] as Account;
  const fee = order ? toNumber(order.data.price) : null;
  return {
    id: entityId(FIRM, root.externalId),
    firm: FIRM,
    externalId: root.externalId,
    program: programOf(order, accountType),
    size: root.size,
    purchasedAt: order ? paidAt(order) : null,
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: chain.map((account) => account.id),
  };
}

/** A paid order with no account to show for it is still money spent. */
export function toOrphanChallenge(order: RawRecord): Challenge {
  const externalId = `order-${order.externalId}`;
  const fee = toNumber(order.data.price);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    program: programOf(order, ''),
    size: 0,
    purchasedAt: paidAt(order),
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: [],
  };
}
