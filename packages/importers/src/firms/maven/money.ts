import type { JsonValue } from '../../contract/json';
import { toNumber } from '../../shared';

/** Maven counts account and payout money in cents: 1000000 is $10,000.00. */
export function fromCents(value: JsonValue | undefined): number | null {
  const cents = toNumber(value);
  return cents === null ? null : Math.round(cents) / 100;
}

export function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}
