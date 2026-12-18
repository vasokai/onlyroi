import type { JsonObject, JsonValue } from '../../contract/json';
import type { RawRecord } from '../../contract/raw-record';
import type { DatedPurchase } from '../../shared';
import { toIso } from '../../shared';

const PAID = 'completed';

export interface PaidPurchase extends DatedPurchase {
  data: JsonObject;
}

// The billing page writes a size as "$10K"; the page payload doubles the sign. A plain number is taken as it is.
export function sizeOf(value: JsonValue | undefined): number {
  const text = String(value ?? '')
    .replaceAll('$', '')
    .replaceAll(',', '')
    .trim()
    .toUpperCase();
  const scale = text.endsWith('K') ? 1_000 : text.endsWith('M') ? 1_000_000 : 1;
  const amount = Number(scale === 1 ? text : text.slice(0, -1));
  return Number.isFinite(amount) ? amount * scale : 0;
}

/** Only a completed purchase was charged; a failed or pending one cost nothing and made no account. */
export function paidPurchases(records: readonly RawRecord[]): PaidPurchase[] {
  return records
    .filter((record) => record.data.status === PAID)
    .map((record) => ({
      externalId: record.externalId,
      size: sizeOf(record.data.accountSize),
      // The page writes a date as "$D2026-08-13T…".
      purchasedAt: toIso(String(record.data.createdAt ?? '').replace(/^\$D/, '')),
      data: record.data,
    }));
}
