import type { TradingMethod } from '@onlyroi/core';
import { cn, Tooltip, TooltipContent, TooltipTrigger } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { MethodGlyph } from './method-glyph';

const text = COPY.profile.methods;

/** How they trade, as a row of drawn marks that say their name when pointed at. */
export function MethodMarks({ methods, className }: { methods: readonly TradingMethod[]; className?: string }) {
  if (methods.length === 0) return null;
  return (
    <ul aria-label={text.label} className={cn('method-marks flex flex-wrap gap-1.5', className)}>
      {methods.map((method) => (
        <li key={method}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role="img"
                aria-label={text.names[method]}
                className="grid size-9 place-items-center rounded-lg bg-white/6 text-ink-medium transition-colors hover:bg-white/10 hover:text-ink"
              >
                <MethodGlyph method={method} />
              </span>
            </TooltipTrigger>
            <TooltipContent>{text.names[method]}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}
