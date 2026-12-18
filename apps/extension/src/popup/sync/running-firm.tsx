import { findFirmMeta } from '@onlyroi/importers/firms';
import type { RunState } from '../../messaging/protocol';
import { CloseIcon } from '../components/close-icon';
import { POPUP_COPY } from '../copy';
import { FirmLogo } from '../home/firm-logo';
import { RunStatus } from './run-status';

interface RunningFirmProps {
  run: RunState;
  onCancel(firm: string): void;
}

export function RunningFirm({ run, onCancel }: RunningFirmProps) {
  const name = findFirmMeta(run.firm)?.name ?? run.firm;
  return (
    <li className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className="flex flex-none *:size-5 *:rounded">
          <FirmLogo slug={run.firm} name={name} />
        </span>
        <span className="min-w-0 flex-1 shimmer-text truncate">{POPUP_COPY.running.title(name)}</span>
        <button
          type="button"
          aria-label={POPUP_COPY.running.cancel(name)}
          title={POPUP_COPY.running.cancel(name)}
          onClick={() => onCancel(run.firm)}
          className="-mr-1 grid size-6 flex-none cursor-pointer place-items-center rounded text-ink-muted transition-colors duration-200 hover:bg-white/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover"
        >
          <CloseIcon />
        </button>
      </p>
      <RunStatus progress={run.progress} finishAt={run.finishAt ?? null} />
    </li>
  );
}
