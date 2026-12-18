'use client';

import { useState, type ReactNode } from 'react';
import { cn } from './cn';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

interface InfoTipProps {
  /** What the tooltip says about the underlined text. */
  tip: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom';
  /** For a trigger that is a mark of its own, such as a dot, and wants no underline. */
  plain?: boolean;
  className?: string;
}

// Radix tooltips close on click and never open on touch, so a tap opens it here instead.
export function InfoTip({ tip, children, side = 'top', plain = false, className }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            setOpen(true);
          }}
          className={cn(
            'cursor-help focus-visible:outline-2 focus-visible:outline-accent-hover',
            plain
              ? null
              : 'rounded-sm text-left underline decoration-current/45 decoration-dotted decoration-1 underline-offset-4 transition-colors hover:decoration-current',
            className,
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side={side} className="text-left">
        {tip}
      </TooltipContent>
    </Tooltip>
  );
}
