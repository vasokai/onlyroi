import { cn, Logo, NotchShell } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { SyncRefusedDialog } from '../sync/sync-refused-dialog';

interface PopupFrameProps {
  /** What sits opposite the logo, if anything. */
  action?: ReactNode;
  /** The panel's pages: a bar along its foot when narrow, a sidebar otherwise. */
  rail?: ReactNode;
  children: ReactNode;
}

export function PopupFrame({ action, rail, children }: PopupFrameProps) {
  return (
    <NotchShell
      notch={
        <h1 className="flex items-center">
          <Logo className="text-[15px]" />
        </h1>
      }
      className="flex text-ink"
    >
      {rail}
      <SyncRefusedDialog />
      {/* Where the bar shows, the page ends above it. */}
      <div className={cn('flex min-w-0 flex-1 flex-col gap-4 p-4', rail ? 'pb-18 sm:pb-4' : null)}>
        <header className="relative flex min-h-8 items-center justify-end gap-2">{action}</header>
        <div className="relative flex flex-1 flex-col gap-4">{children}</div>
      </div>
    </NotchShell>
  );
}
