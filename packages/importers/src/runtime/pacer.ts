import type { SafePace } from './safe-pace';

export interface Clock {
  now(): number;
  sleep(ms: number): Promise<void>;
}

export const systemClock: Clock = {
  now: () => Date.now(),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

/** Runs tasks no closer together than the pace allows, and never more than `concurrency` at once. */
export function createPacer(pace: SafePace, clock: Clock = systemClock) {
  let running = 0;
  let started = 0;
  let nextStart = 0;
  const waiting: Array<() => void> = [];

  const release = () => {
    running -= 1;
    waiting.shift()?.();
  };

  return async function paced<T>(task: () => Promise<T>): Promise<T> {
    if (running >= pace.concurrency) await new Promise<void>((resolve) => waiting.push(resolve));
    running += 1;
    try {
      const startAt = Math.max(clock.now(), nextStart);
      nextStart = startAt + pace.intervalAfter(started);
      started += 1;
      const wait = startAt - clock.now();
      if (wait > 0) await clock.sleep(wait);
      return await task();
    } finally {
      release();
    }
  };
}
