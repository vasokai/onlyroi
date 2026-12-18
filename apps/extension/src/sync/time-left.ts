import type { CollectProgress } from '@onlyroi/importers';

export interface Pacing {
  step: string;
  /** Where the count stood, and when, at the latest update. */
  done: number;
  at: number;
  /** How long one item is taking lately, or `null` before a second update has shown it. */
  perItemMs: number | null;
}

// A sync slows down after its opening requests, so recent items count for more than early ones.
const RECENT_WEIGHT = 0.3;

/** The pace after this update: the same step carries on from what is known, a new step or a restart begins again. */
export function pacingFor(progress: CollectProgress, known: Pacing | null, now: number): Pacing {
  if (!known || known.step !== progress.step || progress.done < known.done) {
    return { step: progress.step, done: progress.done, at: now, perItemMs: null };
  }
  const counted = progress.done - known.done;
  if (counted === 0) return known;
  const latest = (now - known.at) / counted;
  const perItemMs = known.perItemMs === null ? latest : known.perItemMs * (1 - RECENT_WEIGHT) + latest * RECENT_WEIGHT;
  return { step: progress.step, done: progress.done, at: now, perItemMs };
}

/** When the step should end at that pace, or `null` while the pace or the amount of work is unknown. */
export function finishTime(progress: CollectProgress, pacing: Pacing): number | null {
  if (progress.total === null || pacing.perItemMs === null) return null;
  return pacing.at + pacing.perItemMs * (progress.total - progress.done);
}
