import type { SyncOutcome } from '@onlyroi/store';
import { useEffect, useRef, useState } from 'react';
import { onRunsChanged, readRuns } from '../../background/runs';
import type { RunState } from '../../messaging/protocol';
import { staysOnScreen } from './outcome-tone';

export interface EndedRun {
  firm: string;
  outcome: SyncOutcome;
}

/** Syncs seen to end badly while this view is open, until the firm is read again or the notice is dismissed. */
export function useEndedRuns(): [EndedRun[], (firm: string) => void] {
  const [ended, setEnded] = useState<EndedRun[]>([]);
  const running = useRef(new Set<string>());
  const forget = (firm: string) => setEnded((runs) => runs.filter((run) => run.firm !== firm));

  useEffect(() => {
    const watch = (runs: Record<string, RunState>) => {
      for (const run of Object.values(runs)) {
        if (run.status === 'running') {
          running.current.add(run.runId);
          forget(run.firm);
          continue;
        }
        const { firm, outcome } = run;
        const sawItRun = running.current.delete(run.runId);
        if (sawItRun && outcome && staysOnScreen(outcome)) {
          setEnded((known) => [...known.filter((other) => other.firm !== firm), { firm, outcome }]);
        }
      }
    };
    void readRuns().then(watch);
    return onRunsChanged(watch);
  }, []);

  return [ended, forget];
}
