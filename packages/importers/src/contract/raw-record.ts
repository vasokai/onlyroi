import type { JsonObject } from './json';

export const RECORD_KINDS = ['order', 'account', 'payout', 'trade'] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];

export interface RawRecord {
  kind: RecordKind;
  externalId: string;
  data: JsonObject;
}
