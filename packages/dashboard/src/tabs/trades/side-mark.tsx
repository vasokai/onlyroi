import type { Trade } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import { COPY } from '../../copy';

export function SideMark({ side }: { side: Trade['side'] }) {
  return (
    <span
      className={cn(
        'inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold tracking-[.05em] uppercase',
        side === 'buy' ? 'bg-accent/15 text-accent' : 'bg-white/10 text-ink-medium',
      )}
    >
      {COPY.trades.sides[side]}
    </span>
  );
}
