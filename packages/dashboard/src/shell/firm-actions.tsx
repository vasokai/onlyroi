import { Button } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { COPY } from '../copy';

interface FirmActionsProps {
  /** Opens the host's page of firms to connect, where it has one. */
  onConnect?: () => void;
  /** The host's own sync controls: how a running one is getting on, and what can be read now. */
  status?: ReactNode;
  /** Whether a firm is connected already, which makes connecting another the lesser action. */
  connected: boolean;
}

/** Beside the filters on every page of results: the host's sync controls and the way to connect a firm. */
export function FirmActions({ onConnect, status, connected }: FirmActionsProps) {
  const text = COPY.firmActions;
  return (
    <div role="group" aria-label={text.label} className="flex flex-wrap items-center gap-2">
      {status}
      {onConnect ? (
        <Button size="sm" variant={connected ? 'secondary' : 'primary'} onClick={onConnect}>
          {text.connect}
        </Button>
      ) : null}
    </div>
  );
}
