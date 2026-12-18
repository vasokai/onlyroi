import type { ReactNode } from 'react';
import { cn } from './cn';

// The inverted curve that joins the notch to the shell's inner edge, from the reference design.
function Wing({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={cn('absolute top-0 size-4 overflow-visible text-shell', side === 'left' ? 'right-full' : 'left-full')}
    >
      <path
        fill="currentColor"
        d={
          side === 'left'
            ? 'M 0 0 C 11.046 0 20 8.954 20 20 H 21 V -1 H 0 Z'
            : 'M 20 0 C 8.954 0 0 8.954 0 20 H -1 V -1 H 20 Z'
        }
      />
    </svg>
  );
}

interface NotchShellProps {
  /** What the notch at the top centre carries. */
  notch: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The app inside a graphite shell, with a notch of the shell hanging from the top centre. It scrolls inside. */
export function NotchShell({ notch, children, className }: NotchShellProps) {
  return (
    <div className="h-dvh bg-shell p-2 max-sm:p-0">
      <div className="relative h-full overflow-hidden rounded-2xl bg-ground max-sm:rounded-none">
        <div className="absolute top-0 left-1/2 z-30 flex h-8 -translate-x-1/2 items-center rounded-b-[14px] bg-shell px-5">
          <Wing side="left" />
          {notch}
          <Wing side="right" />
        </div>
        {/* Below md the header's buttons reach the middle, so the page starts under the notch. */}
        <div className={cn('h-full overflow-y-auto max-md:pt-7', className)}>{children}</div>
      </div>
    </div>
  );
}
