import { correctionSchema, profileSchema, type Correction, type Profile } from '@onlyroi/core';
import { RECORD_KINDS } from '@onlyroi/importers';
import { z } from 'zod';
import {
  SYNC_OUTCOMES,
  type FirmConnection,
  type LocalRecordStore,
  type RecordStore,
  type StoredRecord,
} from '../types';

export const BACKUP_VERSION = 1;

const instant = z.iso.datetime();
const count = z.number().int().nonnegative();

const recordSchema = z.object({
  firm: z.string().min(1),
  kind: z.enum(RECORD_KINDS),
  externalId: z.string().min(1),
  data: z.record(z.string(), z.json()),
  firstSeenAt: instant,
  updatedAt: instant,
  lastSeenAt: instant,
});

const connectionSchema = z.object({
  firm: z.string().min(1),
  consentedAt: instant.nullable(),
  autoSync: z.boolean(),
  lastSyncedAt: instant.nullable(),
  lastOutcome: z.enum(SYNC_OUTCOMES).nullable(),
  lastSummary: z.object({ added: count, changed: count, unchanged: count }).nullable(),
});

export const backupSchema = z.object({
  version: z.literal(BACKUP_VERSION),
  exportedAt: instant,
  records: z.array(recordSchema),
  settled: z.array(z.object({ firm: z.string().min(1), accountId: z.string().min(1) })),
  corrections: z.array(correctionSchema),
  connections: z.array(connectionSchema),
  profile: profileSchema.nullable(),
});

/** Everything the extension holds about one trader, in a form that can be written out and read back. */
export interface Backup {
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  records: StoredRecord[];
  settled: { firm: string; accountId: string }[];
  corrections: Correction[];
  connections: FirmConnection[];
  profile: Profile | null;
}

export async function collectBackup(store: RecordStore, profile: Profile | null, now: string): Promise<Backup> {
  const [records, corrections, connections] = await Promise.all([
    store.listRecords(),
    store.listCorrections(),
    store.listConnections(),
  ]);
  const firms = [...new Set([...records.map((record) => record.firm), ...connections.map((each) => each.firm)])];
  const settled = await Promise.all(
    firms.map(async (firm) => (await store.listSettled(firm)).map((accountId) => ({ firm, accountId }))),
  );
  return {
    version: BACKUP_VERSION,
    exportedAt: now,
    records,
    settled: settled.flat(),
    corrections,
    connections,
    profile,
  };
}

export interface RestoreSummary {
  firms: number;
  records: number;
}

/**
 * Lays a backup over what the store holds: records it lacks are added, ones it has are kept or updated by the
 * usual rules, and nothing already there is removed. The profile is the caller's to put back.
 */
export async function restoreBackup(store: LocalRecordStore, backup: Backup, now: string): Promise<RestoreSummary> {
  const byFirm = new Map<string, StoredRecord[]>();
  for (const record of backup.records) byFirm.set(record.firm, [...(byFirm.get(record.firm) ?? []), record]);
  for (const [firm, records] of byFirm) {
    await store.upsertRecords(
      firm,
      records.map(({ kind, externalId, data }) => ({ kind, externalId, data })),
      now,
    );
  }
  const settledByFirm = new Map<string, string[]>();
  for (const { firm, accountId } of backup.settled)
    settledByFirm.set(firm, [...(settledByFirm.get(firm) ?? []), accountId]);
  for (const [firm, accountIds] of settledByFirm) await store.addSettled(firm, accountIds);
  for (const connection of backup.connections) await store.saveConnection(connection);
  for (const correction of backup.corrections) await store.setCorrection(correction);
  return { firms: byFirm.size, records: backup.records.length };
}
