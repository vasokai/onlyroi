import type { RecordKind } from '@onlyroi/importers';
import type { SyncBatch } from './types';

/** How one record is told apart within a firm: the same id under two kinds is two records. */
export const recordKey = (kind: RecordKind | string, externalId: string) => `${kind}|${externalId}`;

/** What a sync shows of the dashboard it read: every record, and every settled account still listed there. */
export function evidenceOf(batch: Pick<SyncBatch, 'records' | 'stillListed'>): Set<string> {
  return new Set([
    ...batch.records.map((record) => recordKey(record.kind, record.externalId)),
    ...batch.stillListed.map((accountId) => recordKey('account', accountId)),
  ]);
}

/**
 * A firm login's history always reappears in its next sync, so a sync that shares nothing with what the user
 * already holds from the firm was read from a different login. A first sync, or one that read nothing, passes.
 */
export function continuesHistory(held: ReadonlySet<string>, evidence: ReadonlySet<string>): boolean {
  if (held.size === 0 || evidence.size === 0) return true;
  for (const key of evidence) if (held.has(key)) return true;
  return false;
}
