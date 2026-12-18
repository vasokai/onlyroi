import type { TradingMethod } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import { METHOD_GLYPHS } from './method-glyphs';

export function MethodGlyph({ method, className }: { method: TradingMethod; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn('method-glyph size-6 flex-none', className)}
    >
      {METHOD_GLYPHS[method]}
    </svg>
  );
}
