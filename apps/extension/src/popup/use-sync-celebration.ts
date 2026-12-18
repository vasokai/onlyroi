import { useEffect, useRef, useState } from 'react';
import type { RunState } from '../messaging/protocol';

export type Celebration = 'idle' | 'shown' | 'leaving';

const SHOWN_MS = 2200;
// Matches the fade-out's duration in the stylesheet.
const LEAVING_MS = 400;

/** Marks the moments after a sync is seen to finish well; one that ended while the panel was shut is not replayed. */
export function useSyncCelebration(run: RunState | undefined): Celebration {
  const [phase, setPhase] = useState<Celebration>('idle');
  const wasRunning = useRef(false);
  const running = run?.status === 'running';
  const succeeded = run?.status === 'finished' && run.outcome === 'success';

  useEffect(() => {
    const justFinished = wasRunning.current && succeeded;
    wasRunning.current = running;
    if (!justFinished) return;
    setPhase('shown');
    const leave = setTimeout(() => setPhase('leaving'), SHOWN_MS);
    const done = setTimeout(() => setPhase('idle'), SHOWN_MS + LEAVING_MS);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [running, succeeded]);

  return phase;
}
