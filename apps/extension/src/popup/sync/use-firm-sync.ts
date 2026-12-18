import type { FirmMeta } from '@onlyroi/importers';
import type { SyncOutcome } from '@onlyroi/store';
import { startSync } from '../start-sync';
import { useConnection } from '../use-connection';
import { useRun } from '../use-run';
import { useSyncCelebration } from '../use-sync-celebration';
import { percentOf } from './run-progress';

export type SyncPhase = 'loading' | 'ready' | 'running' | 'done' | 'leaving';

export interface FirmSync {
  phase: SyncPhase;
  /** How far a running sync has got, when the firm says how much there is. */
  percent: number | null;
  /** Why the last sync did not finish well, if it did not. */
  problem: Exclude<SyncOutcome, 'success'> | null;
  lastSyncedAt: string | null;
  start(): void;
}

/** Everything a sync control shows for the firm on screen, whatever shape the control takes. */
export function useFirmSync(meta: FirmMeta, tabId: number): FirmSync {
  const run = useRun(meta.slug);
  const celebration = useSyncCelebration(run);
  const [connection, refresh] = useConnection(meta.slug);
  const running = run?.status === 'running';
  const progress = running ? run.progress : null;
  const outcome = connection?.lastOutcome ?? null;
  return {
    phase: running
      ? 'running'
      : celebration === 'shown'
        ? 'done'
        : celebration === 'leaving'
          ? 'leaving'
          : connection
            ? 'ready'
            : 'loading',
    percent: percentOf(progress),
    problem: running || outcome === null || outcome === 'success' ? null : outcome,
    lastSyncedAt: connection?.lastSyncedAt ?? null,
    start: () => void startSync(meta, tabId).then(refresh),
  };
}
