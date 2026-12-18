import type { ReactNode } from 'react';
import { cn } from './cn';

/** The lit edge on its own: brightest at the top centre, gone by the foot. Whatever wears it supplies the width. */
export const RIM_LIGHT =
  'bg-[radial-gradient(59%_100%_at_50%_0%,#c9ffe1_0%,var(--color-accent)_39%,#0a5c33_75%,transparent_100%)]';

const RIM = `relative rounded-2xl shadow-[0_40px_80px_rgb(0_0_0/0.8)] ${RIM_LIGHT} p-px opacity-90 sm:p-[2px]`;

interface GlowFrameProps {
  className?: string;
  /** For the frame as a whole, rim and glow included, such as a height it should fill. */
  frameClassName?: string;
  /** Below `sm`, drops the rim and the surface and keeps only the glow, so it sits in the page like the rest. */
  seamless?: boolean;
  children: ReactNode;
}

/** A panel lit from above: a green rim that fades out down the sides, and a soft glow behind its top edge. */
export function GlowFrame({ className, frameClassName, seamless = false, children }: GlowFrameProps) {
  return (
    <div className={cn('relative flex w-full flex-col', frameClassName)}>
      <div
        aria-hidden="true"
        data-glow
        className="pointer-events-none absolute inset-x-[8%] -top-5 h-[120px] rounded-full bg-accent/45 opacity-75 blur-[70px]"
      />
      <div
        className={cn(RIM, 'flex min-h-0 flex-1 flex-col', seamless && 'max-sm:bg-none max-sm:p-0 max-sm:shadow-none')}
      >
        {/* 15px = the rim's 16px corner less its 1px width, so the two curves stay parallel. */}
        <div
          className={cn(
            'flex-1 overflow-hidden rounded-[15px] bg-ground',
            seamless && 'max-sm:overflow-visible max-sm:rounded-none max-sm:bg-transparent',
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
