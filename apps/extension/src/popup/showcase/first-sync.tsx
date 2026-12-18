import { Button } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';
import { FirmLogo } from '../home/firm-logo';
import type { SyncTarget } from '../sync/sync-target';
import { useFirmSync } from '../sync/use-firm-sync';

/** The first sync of the firm on screen, offered where a new account is looking. */
export function FirstSync({ meta, tabId }: SyncTarget) {
  const sync = useFirmSync(meta, tabId);
  const running = sync.phase === 'running';
  return (
    <Button
      disabled={running || sync.phase === 'loading'}
      onClick={sync.start}
      className="[&_img]:size-5 [&_img]:rounded"
    >
      <FirmLogo slug={meta.slug} name={meta.name} />
      {running ? POPUP_COPY.running.short(sync.percent) : POPUP_COPY.home.showcase.sync(meta.name)}
    </Button>
  );
}
