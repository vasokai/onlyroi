import { useEffect, useState } from 'react';
import { onRunsChanged, readRuns } from '../../background/runs';
import type { RunState } from '../../messaging/protocol';

const unexplained = (runs: Record<string, RunState>) =>
  Object.values(runs).filter((run) => run.stopped === 'tab-closed' || run.stopped === 'stalled');

/** Syncs that ended by themselves, which the user has not yet been told about. A cancelled one needs no telling. */
export function useStopped(): RunState[] {
  const [runs, setRuns] = useState<RunState[]>([]);
  useEffect(() => {
    void readRuns().then((all) => setRuns(unexplained(all)));
    return onRunsChanged((all) => setRuns(unexplained(all)));
  }, []);
  return runs;
}
