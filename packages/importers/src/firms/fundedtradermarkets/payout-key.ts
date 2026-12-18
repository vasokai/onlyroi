import type { JsonObject } from '../../contract/json';

/** A payout has no id of its own, so the moment, amount and method it was requested with stand in for one. */
export function payoutKey(data: JsonObject): string {
  return [data.submittedAt, data.amount, data.method].map((part) => String(part ?? '')).join('|');
}
