import { Button } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';
import type { SyncTarget } from '../sync/sync-target';
import { FirstSync } from './first-sync';
import { Showcase } from './showcase';

interface PanelShowcaseProps {
  /** The supported firm whose page the tab is on, if any. */
  firm: SyncTarget | null;
  onConnect(): void;
}

/** The showcase inside the panel, where a first sync is one press away. */
export function PanelShowcase({ firm, onConnect }: PanelShowcaseProps) {
  const text = POPUP_COPY.home.showcase;
  return (
    <Showcase
      body={firm ? text.onFirm(firm.meta.name) : text.body}
      action={
        <>
          {firm ? <FirstSync {...firm} /> : null}
          <Button variant={firm ? 'secondary' : 'primary'} onClick={onConnect}>
            {POPUP_COPY.connect.button}
          </Button>
        </>
      }
    />
  );
}
