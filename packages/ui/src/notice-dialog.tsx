'use client';

import { AlertDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { buttonClass } from './button';

interface NoticeDialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** What the notice is about, above the title: a mark and a name. */
  header?: ReactNode;
  title: string;
  children: ReactNode;
  closeLabel: string;
  /** The way forward, when there is one. */
  actionLabel?: string;
  onAction?(): void;
}

/** Tells the user something ended in a way they can put right, and must be read before going on. */
export function NoticeDialog(props: NoticeDialogProps) {
  const { open, onOpenChange, header, title, children, closeLabel, actionLabel, onAction } = props;
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px]" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md bg-panel shadow-[0_24px_64px_rgb(0_0_0/0.7)]">
          <div aria-hidden="true" className="h-1 bg-warn" />
          <div className="flex flex-col gap-3 p-5">
            {header}
            <AlertDialog.Title className="text-base font-semibold text-ink">{title}</AlertDialog.Title>
            <AlertDialog.Description asChild>
              <div className="flex flex-col gap-2 text-sm text-ink-muted">{children}</div>
            </AlertDialog.Description>
            <div className="mt-2 flex gap-2 *:flex-1">
              <AlertDialog.Cancel className={buttonClass('secondary', 'md')}>{closeLabel}</AlertDialog.Cancel>
              {actionLabel ? (
                <AlertDialog.Action className={buttonClass('primary', 'md')} onClick={onAction}>
                  {actionLabel}
                </AlertDialog.Action>
              ) : null}
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
