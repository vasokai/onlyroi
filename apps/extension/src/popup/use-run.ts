import { useEffect, useState } from 'react';
import { getRun, onRunsChanged } from '../background/runs';
import type { RunState } from '../messaging/protocol';

export function useRun(firm: string): RunState | undefined {
  const [run, setRun] = useState<RunState>();
  useEffect(() => {
    void getRun(firm).then(setRun);
    return onRunsChanged((runs) => setRun(runs[firm]));
  }, [firm]);
  return run;
}
