import { entityId, type Challenge } from '@onlyroi/core';
import { isJsonObject, type JsonObject } from '../../contract/json';
import { toIso, toNumber, toText } from '../../shared';
import { PROGRAM_PRODUCT } from './fields';
import { the5ersMeta } from './meta';
import { roundCents } from './money';

const FIRM = the5ersMeta.slug;
const PAID = 'completed';

function programItem(data: JsonObject): JsonObject | undefined {
  const items = Array.isArray(data.items) ? data.items.filter(isJsonObject) : [];
  return items.find((item) => item.productType === PROGRAM_PRODUCT);
}

// `convertedPrice` is in the currency paid; the dashboard gets it from US dollars times `currencyRate`.
function feeInDollars(data: JsonObject): number | null {
  const paid = toNumber(data['paymentData.convertedPrice']);
  const rate = toNumber(data['paymentData.currencyRate']) ?? 1;
  return paid === null || rate <= 0 ? null : roundCents(paid / rate);
}

/** One challenge per paid purchase. Its accounts are not known: the purchase does not name them. */
export function toChallenge(externalId: string, data: JsonObject): Challenge | null {
  if (data.status !== PAID) return null;
  const item = programItem(data);
  const fee = feeInDollars(data);
  return {
    id: entityId(FIRM, externalId),
    firm: FIRM,
    externalId,
    program: toText(item?.['metadata.productName']) ?? '',
    size: toNumber(item?.['metadata.buyingPower']) ?? 0,
    purchasedAt: toIso(data.createdAt),
    fee,
    feeSource: fee === null ? 'unknown' : 'firm',
    accountIds: [],
  };
}
