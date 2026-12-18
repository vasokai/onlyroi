import { Button, cn } from '@onlyroi/ui';
import { CheckIcon } from '../components/check-icon';
import { POPUP_COPY } from '../copy';
import { FirmLogo } from '../home/firm-logo';
import type { SyncTarget } from './sync-target';
import { syncHint } from './sync-when';
import { useFirmSync } from './use-firm-sync';

/** The sync for the firm on screen, as a button for the header. */
export function HeaderSync({ meta, tabId }: SyncTarget) {
  const sync = useFirmSync(meta, tabId);
  const text = POPUP_COPY.ready;
  if (sync.phase === 'done' || sync.phase === 'leaving') {
    return (
      <p
        role="status"
        className={cn(
          'flex h-8 items-center gap-1.5 px-2 text-xs font-medium text-gain',
          sync.phase === 'leaving' && 'fade-out',
        )}
      >
        <CheckIcon />
        {text.success}
      </p>
    );
  }
  // While the firm is being read, the header's syncing indicator speaks for it.
  if (sync.phase === 'running') return null;
  return (
    <Button
      size="sm"
      disabled={sync.phase === 'loading'}
      title={syncHint(meta.name, sync.lastSyncedAt)}
      onClick={sync.start}
      className="fade-in [&_img]:size-4 [&_img]:rounded"
    >
      <FirmLogo slug={meta.slug} name={meta.name} />
      {text.sync}
    </Button>
  );
}
