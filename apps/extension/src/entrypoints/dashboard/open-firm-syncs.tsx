import { Button } from '@onlyroi/ui';
import { POPUP_COPY } from '../../popup/copy';
import { FirmLogo } from '../../popup/home/firm-logo';
import { startSync } from '../../popup/start-sync';
import { SyncIndicator } from '../../popup/sync/sync-indicator';
import type { SyncTarget } from '../../popup/sync/sync-target';
import { useRunning } from '../../popup/sync/use-running';
import { useOpenFirms } from './use-open-firms';

// More marks than this and the button outgrows the header; the count in its label covers the rest.
const MARKS_SHOWN = 3;

function SyncOpenFirms({ firms }: { firms: readonly SyncTarget[] }) {
  const text = POPUP_COPY.openFirms;
  const names = firms.map((firm) => firm.meta.name);
  const syncAll = () => {
    for (const { meta, tabId } of firms) void startSync(meta, tabId);
  };
  return (
    <Button size="sm" title={text.hint(names)} onClick={syncAll} className="fade-in">
      {/* Each mark laps the one before it, so three take the room of two. */}
      <span aria-hidden="true" className="flex items-center [&>*]:size-4 [&>*]:rounded [&>*+*]:-ml-1.5">
        {firms.slice(0, MARKS_SHOWN).map(({ meta }) => (
          <FirmLogo key={meta.slug} slug={meta.slug} name={meta.name} />
        ))}
      </span>
      {text.sync(firms.length)}
    </Button>
  );
}

/** One button for every firm open in a tab of this window, and how the syncs under way are getting on. */
export function OpenFirmSyncs() {
  const open = useOpenFirms();
  const running = new Set(useRunning().map((run) => run.firm));
  const waiting = open.filter((firm) => !running.has(firm.meta.slug));
  return (
    <>
      <SyncIndicator />
      {waiting.length > 0 ? <SyncOpenFirms firms={waiting} /> : null}
    </>
  );
}
