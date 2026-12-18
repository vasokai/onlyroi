import type { CollectProgress } from '@onlyroi/importers';
import { SyncProgress } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';
import { percentOf, stepLabel } from './run-progress';
import { useSecondsLeft } from './use-seconds-left';

/** The bar and the lines under it: what a running sync is reading, how far it has got and how long is left. */
interface RunStatusProps {
  progress: CollectProgress | null;
  finishAt: number | null;
}

export function RunStatus({ progress, finishAt }: RunStatusProps) {
  const label = stepLabel(progress);
  const percent = percentOf(progress);
  const secondsLeft = useSecondsLeft(finishAt);
  return (
    <>
      <SyncProgress label={label} percent={percent} />
      <p className="flex justify-between gap-3 text-sm" aria-live="polite">
        <span className="shimmer-text">{label}</span>
        {percent === null ? null : <span className="text-ink-medium tabular-nums">{percent}%</span>}
      </p>
      {secondsLeft === null ? null : (
        <p className="text-xs text-ink-muted tabular-nums first-letter:uppercase">
          {POPUP_COPY.running.timeLeft(secondsLeft)}
        </p>
      )}
    </>
  );
}
