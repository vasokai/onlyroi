import type { FirmClient } from './firm-client';
import type { RawRecord } from './raw-record';

export interface CollectProgress {
  step: string;
  done: number;
  total: number | null;
}

export interface CollectContext {
  client: FirmClient;
  signal: AbortSignal;
  emit(record: RawRecord): void;
  progress(progress: CollectProgress): void;
  /**
   * True once a finished account's history was stored by an earlier run, so it need not be fetched again.
   * Asked for every account the dashboard lists, before that account is read.
   */
  isSettled(accountExternalId: string): boolean;
  settle(accountExternalId: string): void;
  /**
   * The firm's own id for the signed-in trader, where the firm gives one. It tells one firm login from another;
   * it is never stored as a record.
   */
  identify(firmLogin: string): void;
}
