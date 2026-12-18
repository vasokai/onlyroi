import type { CollectResult } from '@onlyroi/importers/runtime';
import { createIndexedDbStore, type CommitResult, type RecordStore } from '@onlyroi/store';
import type { RawRecord } from '@onlyroi/importers';

// A database of its own, in this browser only: what a sync has read so far, before any of it is the user's data.
const staged = createIndexedDbStore('onlyroi-sync-staging');

/**
 * Where a running sync keeps what it reads. It becomes the user's data only if the sync ends well and the store
 * accepts it, all of it at once; a sync that is cancelled, cut short or refused is thrown away.
 */
export const staging = {
  add: (firm: string, records: readonly RawRecord[]) => staged.upsertRecords(firm, records, new Date().toISOString()),
  settle: (firm: string, accountIds: readonly string[]) => staged.addSettled(firm, accountIds),
  settled: (firm: string) => staged.listSettled(firm),
  discard: (firm: string) => staged.deleteFirm(firm),
  clear: () => staged.deleteEverything(),

  async commit(firm: string, into: RecordStore, read: CollectResult, now: string): Promise<CommitResult> {
    const records = await staged.listRecords(firm);
    const result = await into.commitSync(
      firm,
      {
        records: records.map(({ kind, externalId, data }) => ({ kind, externalId, data })),
        settled: await staged.listSettled(firm),
        stillListed: read.stillListed,
        firmLogin: read.firmLogin,
      },
      now,
    );
    await staged.deleteFirm(firm);
    return result;
  },
};
