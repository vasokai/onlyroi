import { Badge, RefreshIcon } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';

interface FirmMarksProps {
  beta: boolean;
  connected: boolean;
  /** Being read right now: said in place of whether it is connected, which is about to change. */
  syncing: boolean;
}

export function FirmMarks({ beta, connected, syncing }: FirmMarksProps) {
  const text = POPUP_COPY.connect;
  return (
    <>
      {beta ? <Badge>{text.beta}</Badge> : null}
      {syncing ? (
        <span role="status" className="inline-flex flex-none items-center gap-1.5 text-xs font-medium text-accent">
          <RefreshIcon spinning />
          <span className="shimmer-text">{text.syncing}</span>
        </span>
      ) : connected ? (
        <Badge tone="accent">{text.connected}</Badge>
      ) : null}
    </>
  );
}
