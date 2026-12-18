import { RefreshIcon, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { findFirmMeta } from '@onlyroi/importers/firms';
import { useState } from 'react';
import type { RunState } from '../../messaging/protocol';
import { POPUP_COPY } from '../copy';
import { RunningFirm } from './running-firm';
import { SyncRunningDialog } from './sync-running-dialog';
import { useRunning } from './use-running';

function RunningBadge({ runs }: { runs: readonly RunState[] }) {
  const [open, setOpen] = useState(false);
  // Held here, outside the tooltip: the tooltip closes as the question opens, and would take it along.
  const [asking, setAsking] = useState<string | null>(null);
  const text = POPUP_COPY.running;
  return (
    <>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          {/* A tooltip never opens on touch, so a tap opens it here. */}
          <button
            type="button"
            aria-label={text.indicator(runs.length)}
            onClick={(event) => {
              event.preventDefault();
              setOpen(true);
            }}
            className="inline-flex h-8 flex-none fade-in cursor-help items-center gap-1.5 rounded-md bg-white/[0.06] px-2.5 text-xs font-medium text-accent focus-visible:outline-2 focus-visible:outline-accent-hover"
          >
            <RefreshIcon spinning />
            <span className="hidden shimmer-text sm:inline">{text.badgeFor(runs.length)}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="w-64 p-3">
          {/* However many firms are syncing, each has its row: the list scrolls where the panel is too short. */}
          <ul className="-mr-1 flex max-h-[min(24rem,calc(var(--radix-tooltip-content-available-height)-4rem))] flex-col gap-4 overflow-y-auto pr-1">
            {runs.map((run) => (
              <RunningFirm key={run.firm} run={run} onCancel={setAsking} />
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-muted">{text.keepOpen}</p>
        </TooltipContent>
      </Tooltip>
      {asking ? (
        <SyncRunningDialog
          slug={asking}
          name={findFirmMeta(asking)?.name ?? asking}
          open
          onOpenChange={(next) => (next ? undefined : setAsking(null))}
        />
      ) : null}
    </>
  );
}

/** Shows in the header for as long as any firm is being read; pointing at it says which, and how far along. */
export function SyncIndicator() {
  const runs = useRunning();
  // Mounted only while something runs, so a tooltip left open by one sync is not already open for the next.
  return runs.length > 0 ? <RunningBadge runs={runs} /> : null;
}
