import { continuesHistory, evidenceOf, recordKey } from './sync-rules';
import type { CommitResult, LocalRecordStore, SyncBatch } from './types';

type Writable = Pick<LocalRecordStore, 'listRecords' | 'upsertRecords' | 'addSettled'>;

/**
 * Commits a sync to a store in this browser. Such a store holds one person's data, so the one rule is the history
 * rule: a sync must be of the same firm login as what is already held.
 */
export async function commitLocally(
  store: Writable,
  firm: string,
  batch: SyncBatch,
  now: string,
): Promise<CommitResult> {
  const held = new Set((await store.listRecords(firm)).map((record) => recordKey(record.kind, record.externalId)));
  if (!continuesHistory(held, evidenceOf(batch))) return { status: 'refused', refusal: 'other-login' };
  const summary = await store.upsertRecords(firm, batch.records, now);
  // Settled only after its records are stored; otherwise a failure here would skip the account forever.
  await store.addSettled(firm, batch.settled);
  return { status: 'saved', summary };
}
