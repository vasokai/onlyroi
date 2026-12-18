import { useEffect, useState } from 'react';
import { onRunsChanged, readRuns } from '../../background/runs';
import type { RunState } from '../../messaging/protocol';

const running = (runs: Record<string, RunState>) => Object.values(runs).filter((run) => run.status === 'running');

/** Every sync under way right now, whichever tab or button started it. */
export function useRunning(): RunState[] {
  const [runs, setRuns] = useState<RunState[]>([]);
  useEffect(() => {
    void readRuns().then((all) => setRuns(running(all)));
    return onRunsChanged((all) => setRuns(running(all)));
  }, []);
  return runs;
}
