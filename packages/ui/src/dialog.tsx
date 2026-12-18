'use client';

import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from './cn';

interface DialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: ReactNode;
  closeLabel: string;
  /** `wide` for a form laid out in two columns. */
  size?: 'default' | 'wide';
  children: ReactNode;
}

// The window behind scrolls, never the box. The room at its foot keeps the last field clear of a save bar.
const SCROLLER = 'fixed inset-0 z-50 flex flex-col overflow-y-auto outline-none max-sm:pb-28 sm:px-6 sm:pt-12 sm:pb-32';
// Below `sm` it is a sheet filling the window: a side panel is too narrow for a box floating inside it.
// It never shrinks: a box squeezed to the window's height lets its rows spill out past its own background.
const BOX =
  'relative flex min-h-full flex-none w-full flex-col bg-panel shadow-[0_24px_64px_rgb(0_0_0/0.7)] sm:m-auto sm:min-h-0 sm:rounded-md';
const WIDTHS = { default: 'sm:max-w-[46rem]', wide: 'sm:max-w-[56rem]' } as const;

/** A window over the page for a piece of work with its own beginning and end: one piece, title to last field. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  size = 'default',
  children,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          className={SCROLLER}
          aria-describedby={description ? undefined : ''}
          // The scroller fills the window, so a click beside the box lands on it rather than outside.
          onClick={(event) => event.target === event.currentTarget && onOpenChange(false)}
        >
          <div className={cn(BOX, WIDTHS[size])}>
            <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
              <div className="flex flex-col gap-1">
                <DialogPrimitive.Title className="text-base font-semibold text-ink">{title}</DialogPrimitive.Title>
                {description ? (
                  <DialogPrimitive.Description className="text-sm text-ink-muted">
                    {description}
                  </DialogPrimitive.Description>
                ) : null}
              </div>
              <DialogPrimitive.Close
                aria-label={closeLabel}
                className="-mt-1 -mr-1 flex size-8 flex-none cursor-pointer items-center justify-center rounded-md text-ink-medium transition-colors duration-200 hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-accent-hover"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              </DialogPrimitive.Close>
            </header>
            <div className="flex flex-1 flex-col px-5 pb-5">{children}</div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
