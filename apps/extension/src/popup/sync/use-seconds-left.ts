import { useEffect, useState } from 'react';

const TICK_MS = 1000;

/** Seconds until `finishAt`, counting down; `null` while there is no estimate. */
export function useSecondsLeft(finishAt: number | null): number | null {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (finishAt === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [finishAt]);
  return finishAt === null ? null : Math.max(0, Math.round((finishAt - now) / 1000));
}
