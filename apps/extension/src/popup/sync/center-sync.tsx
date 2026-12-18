import { cn, RefreshIcon } from '@onlyroi/ui';
import { CheckIcon } from '../components/check-icon';
import { POPUP_COPY } from '../copy';
import { FirmLogo } from '../home/firm-logo';
import type { SyncTarget } from './sync-target';
import { SyncRunningDialog } from './sync-running-dialog';
import { syncHint } from './sync-when';
import { useFirmSync } from './use-firm-sync';

// Raised out of the bar by 20px and ringed in the page's own colour, so it reads as sitting on top of it.
const DISC = 'relative -mt-5 flex size-12 flex-none rounded-full ring-4 ring-ground';
// 6px = the 4px ring in the page's colour plus a 2px green edge showing outside it.
const GLOW = 'shadow-[0_0_0_6px_var(--color-accent),0_0_1.5rem_4px_rgb(7_232_138/.45)]';
const BADGE =
  'absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-accent text-on-accent ring-2 ring-ground [&_svg]:size-3';

/** The sync for the firm on screen, wearing the firm's logo, raised out of the middle of the bottom bar on a narrow panel. */
export function CenterSync({ meta, tabId }: SyncTarget) {
  const text = POPUP_COPY.ready;
  const sync = useFirmSync(meta, tabId);
  const logo = (
    <span className="size-full overflow-hidden rounded-full [&>*]:size-full [&>*]:rounded-none">
      <FirmLogo slug={meta.slug} name={meta.name} />
    </span>
  );
  if (sync.phase === 'done' || sync.phase === 'leaving') {
    return (
      <p role="status" className={cn(DISC, GLOW, sync.phase === 'leaving' && 'fade-out')}>
        {logo}
        <span className={BADGE}>
          <CheckIcon />
        </span>
        <span className="sr-only">{text.success}</span>
      </p>
    );
  }
  const running = sync.phase === 'running';
  const button = (
    <button
      type="button"
      aria-label={running ? POPUP_COPY.running.title(meta.name) : text.sync}
      title={syncHint(meta.name, sync.lastSyncedAt)}
      disabled={sync.phase === 'loading'}
      onClick={running ? undefined : sync.start}
      className={cn(
        DISC,
        GLOW,
        'fade-in cursor-pointer transition-[filter] duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-hover disabled:cursor-progress',
      )}
    >
      {logo}
      <span className={BADGE}>
        <RefreshIcon spinning={running} />
      </span>
    </button>
  );
  // Pressed while its firm is being read, it offers to cancel that sync.
  return running ? <SyncRunningDialog slug={meta.slug} name={meta.name} trigger={button} /> : button;
}
