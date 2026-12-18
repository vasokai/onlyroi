import { WarningIcon } from '@onlyroi/ui';
import { findFirmMeta } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import type { PopupMessage } from '../../messaging/protocol';
import { CloseIcon } from '../components/close-icon';
import { POPUP_COPY } from '../copy';
import { useStopped } from './use-stopped';

const dismiss = (firm: string) => {
  const message: PopupMessage = { type: 'sync/dismiss', firm };
  void browser.runtime.sendMessage(message);
};

/** Says why a sync is no longer running when it ended without the user ending it. */
export function StoppedNotice() {
  const text = POPUP_COPY.running.stopped;
  const stopped = useStopped();
  if (stopped.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {stopped.map((run) => (
        <li
          key={run.firm}
          role="alert"
          className="flex items-start gap-2 rounded-md border border-warn/30 bg-warn-soft px-3 py-2 text-sm text-ink"
        >
          <span className="mt-0.5 text-warn">
            <WarningIcon />
          </span>
          <p className="min-w-0 flex-1">
            {run.stopped === 'stalled' || run.stopped === 'tab-closed'
              ? text[run.stopped](findFirmMeta(run.firm)?.name ?? run.firm)
              : null}
          </p>
          <button
            type="button"
            aria-label={text.dismiss}
            onClick={() => dismiss(run.firm)}
            className="-mr-1 grid size-6 flex-none cursor-pointer place-items-center rounded text-ink-muted transition-colors duration-200 hover:bg-white/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover"
          >
            <CloseIcon />
          </button>
        </li>
      ))}
    </ul>
  );
}
