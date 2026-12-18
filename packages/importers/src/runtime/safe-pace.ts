import type { Pace } from '../contract/firm-meta';

/**
 * The fastest any firm is read. A short sync, which is every sync after the first, goes at one request a
 * second; a long one drops to one every two seconds, well under the limit of 60 a minute that is the most
 * common default. A firm's own pace may be slower than this, never faster.
 */
export const PACE_FLOOR = {
  concurrency: 1,
  openingRequests: 20,
  openingIntervalMs: 1000,
  steadyIntervalMs: 2000,
} as const;

export interface SafePace {
  concurrency: number;
  maxAttempts?: number;
  /** The gap to leave after a request, given how many this run has started before it. */
  intervalAfter(started: number): number;
}

export function safePace(pace: Pace): SafePace {
  return {
    concurrency: Math.min(pace.concurrency, PACE_FLOOR.concurrency),
    maxAttempts: pace.maxAttempts,
    intervalAfter: (started) =>
      Math.max(
        pace.minIntervalMs,
        started < PACE_FLOOR.openingRequests ? PACE_FLOOR.openingIntervalMs : PACE_FLOOR.steadyIntervalMs,
      ),
  };
}
