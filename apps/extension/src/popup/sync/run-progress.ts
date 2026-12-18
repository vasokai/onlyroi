import type { CollectProgress } from '@onlyroi/importers';
import { POPUP_COPY } from '../copy';

const STEPS: Record<string, string> = POPUP_COPY.running.steps;

/** How far a run has got, or `null` while the firm has not said how much there is. */
export function percentOf(progress: CollectProgress | null): number | null {
  if (!progress?.total) return null;
  return Math.min(100, Math.round((progress.done / progress.total) * 100));
}

export const stepLabel = (progress: CollectProgress | null) =>
  (progress && STEPS[progress.step]) ?? POPUP_COPY.running.starting;
