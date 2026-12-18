import type { CollectProgress } from '../contract/collect-context';
import { UnexpectedResponseError } from '../contract/errors';
import type { FirmCollector } from '../contract/importer';
import type { RawRecord } from '../contract/raw-record';
import { createFirmClient } from './firm-client';
import type { Clock } from './pacer';
import type { Transport } from './transport';

const BATCH_SIZE = 200;

export interface CollectSink {
  records(batch: RawRecord[]): Promise<void>;
  settled(accountIds: string[]): Promise<void>;
  progress(progress: CollectProgress): void;
}

export interface RunCollectorOptions {
  collector: FirmCollector;
  transport: Transport;
  sink: CollectSink;
  settled: readonly string[];
  signal: AbortSignal;
  clock?: Clock;
}

/** What a finished run knows about whose dashboard it read, besides the records themselves. */
export interface CollectResult {
  /** The firm's id for the signed-in trader, or null where the firm gives none. */
  firmLogin: string | null;
  /** Settled accounts the dashboard still lists: not read again, but proof of whose dashboard this is. */
  stillListed: string[];
}

/** Runs one firm's collector, handing records on in batches so a stopped run keeps what it already fetched. */
export async function runCollector({
  collector,
  transport,
  sink,
  settled,
  signal,
  clock,
}: RunCollectorOptions): Promise<CollectResult> {
  const known = new Set(settled);
  const stillListed = new Set<string>();
  let firmLogin: string | null = null;
  let batch: RawRecord[] = [];
  let newlySettled: string[] = [];
  let flushing: Promise<void> = Promise.resolve();

  const flush = () => {
    const records = batch;
    const accountIds = newlySettled;
    batch = [];
    newlySettled = [];
    flushing = flushing.then(async () => {
      if (records.length) await sink.records(records);
      // Settled only after its records are stored; otherwise a crash here would skip the account forever.
      if (accountIds.length) await sink.settled(accountIds);
    });
    return flushing;
  };

  try {
    await collector.collect({
      client: createFirmClient({ transport, pace: collector.meta.pace, signal, clock }),
      signal,
      emit(record) {
        batch.push(record);
        if (batch.length >= BATCH_SIZE) void flush();
      },
      progress: (progress) => sink.progress(progress),
      isSettled(accountId) {
        if (!known.has(accountId)) return false;
        stillListed.add(accountId);
        return true;
      },
      settle(accountId) {
        newlySettled.push(accountId);
      },
      identify(id) {
        // Two ids in one run would mean the page answered for two people; nothing it read can be trusted.
        if (firmLogin !== null && firmLogin !== id) throw new UnexpectedResponseError('login');
        firmLogin = id;
      },
    });
  } finally {
    await flush();
  }
  return { firmLogin, stillListed: [...stillListed] };
}
