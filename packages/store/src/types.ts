import type { Correction, CorrectionField } from '@onlyroi/core';
import type { RawRecord } from '@onlyroi/importers';

export interface StoredRecord extends RawRecord {
  firm: string;
  firstSeenAt: string;
  updatedAt: string;
  lastSeenAt: string;
}

export interface UpsertSummary {
  added: number;
  changed: number;
  unchanged: number;
}

/** Why a finished sync was not saved. `other-login`: the data held for the firm came from a different firm login. */
export const SYNC_REFUSALS = ['other-login'] as const;
export type SyncRefusal = (typeof SYNC_REFUSALS)[number];

export const SYNC_OUTCOMES = ['success', 'needs-login', 'importer-broken', 'failed', ...SYNC_REFUSALS] as const;
export type SyncOutcome = (typeof SYNC_OUTCOMES)[number];

/** Everything one finished sync read from one firm. It is saved whole, or not at all. */
export interface SyncBatch {
  records: readonly RawRecord[];
  /** Accounts this sync finished reading for good. */
  settled: readonly string[];
  /** Settled accounts the firm still lists: not read again, but proof of whose dashboard this is. */
  stillListed: readonly string[];
  /** The firm's own id for the signed-in trader, or null where the firm gives none. */
  firmLogin: string | null;
}

export type CommitResult = { status: 'saved'; summary: UpsertSummary } | { status: 'refused'; refusal: SyncRefusal };

export interface FirmConnection {
  firm: string;
  consentedAt: string | null;
  autoSync: boolean;
  lastSyncedAt: string | null;
  lastOutcome: SyncOutcome | null;
  lastSummary: UpsertSummary | null;
}

export function emptyConnection(firm: string): FirmConnection {
  return { firm, consentedAt: null, autoSync: false, lastSyncedAt: null, lastOutcome: null, lastSummary: null };
}

/** A user's data. Records arrive only as whole syncs, each checked against what the user already has. */
export interface RecordStore {
  commitSync(firm: string, batch: SyncBatch, now: string): Promise<CommitResult>;
  listRecords(firm?: string): Promise<StoredRecord[]>;
  listSettled(firm: string): Promise<string[]>;
  getConnection(firm: string): Promise<FirmConnection>;
  listConnections(): Promise<FirmConnection[]>;
  saveConnection(connection: FirmConnection): Promise<void>;
  listCorrections(): Promise<Correction[]>;
  setCorrection(correction: Correction): Promise<void>;
  clearCorrection(entityId: string, field: CorrectionField): Promise<void>;
  deleteFirm(firm: string): Promise<void>;
  deleteEverything(): Promise<void>;
}

/** A store in this browser, which a running sync also fills record by record before the whole is committed. */
export interface LocalRecordStore extends RecordStore {
  upsertRecords(firm: string, records: readonly RawRecord[], now: string): Promise<UpsertSummary>;
  addSettled(firm: string, accountIds: readonly string[]): Promise<void>;
}
