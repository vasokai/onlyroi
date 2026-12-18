import type { JsonObject } from '../../contract/json';
import { toNumber } from '../../shared';

// Checked on the live site, 7 Dec 2026: `value` is minor units and `decimal` the places (10448, 2 → 104.48).
export function readMoney(data: JsonObject, field: string): number | null {
  const value = toNumber(data[`${field}.value`]);
  if (value === null) return null;
  const decimal = toNumber(data[`${field}.decimal`]) ?? 0;
  return value / 10 ** decimal;
}
