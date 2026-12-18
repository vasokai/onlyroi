import { SYNC_REFUSALS, type SyncRefusal } from '@onlyroi/store';
import { useEffect, useRef, useState } from 'react';
import { onRunsChanged, readRuns } from '../../background/runs';
import type { RunState } from '../../messaging/protocol';

export interface RefusedRun {
  firm: string;
  refusal: SyncRefusal;
}

const refusalOf = (run: RunState): SyncRefusal | null =>
  run.status === 'finished' ? (SYNC_REFUSALS.find((refusal) => refusal === run.outcome) ?? null) : null;

/** A sync seen to end refused while this view is open; one refused earlier is not replayed. */
export function useRefusedRun(): [RefusedRun | null, () => void] {
  const [refused, setRefused] = useState<RefusedRun | null>(null);
  const running = useRef(new Set<string>());

  useEffect(() => {
    const watch = (runs: Record<string, RunState>) => {
      for (const run of Object.values(runs)) {
        const refusal = refusalOf(run);
        if (refusal && running.current.has(run.runId)) setRefused({ firm: run.firm, refusal });
        if (run.status === 'running') running.current.add(run.runId);
        else running.current.delete(run.runId);
      }
    };
    void readRuns().then(watch);
    return onRunsChanged(watch);
  }, []);

  return [refused, () => setRefused(null)];
}
