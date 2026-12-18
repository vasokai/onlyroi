import type { RawRecord } from '@onlyroi/importers';
import { canonicalJson } from './canonical';
import type { StoredRecord, UpsertSummary } from './types';

export type MergeResult = { record: StoredRecord; change: keyof UpsertSummary };

export function mergeRecord(
  firm: string,
  existing: StoredRecord | undefined,
  incoming: RawRecord,
  now: string,
): MergeResult {
  if (!existing) {
    return { record: { ...incoming, firm, firstSeenAt: now, updatedAt: now, lastSeenAt: now }, change: 'added' };
  }
  if (canonicalJson(existing.data) === canonicalJson(incoming.data)) {
    return { record: { ...existing, lastSeenAt: now }, change: 'unchanged' };
  }
  return { record: { ...existing, data: incoming.data, updatedAt: now, lastSeenAt: now }, change: 'changed' };
}
