import type { FirmPayouts, MonthRow } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import { formatShortMoney, formatSignedMoney } from '../../format/money';
import { PayerDots } from './payer-dots';
import { isQuietMonth } from './quiet-month';

interface MonthBlockProps {
  /** The month's short name, e.g. "Dec". */
  name: string;
  row: MonthRow | null;
  payers: readonly FirmPayouts[];
  /** The year's largest gain or loss, which takes the fullest shade. */
  largest: number;
}

// Above this much green the tile is bright enough to need dark text.
const BRIGHT = 55;

function shadeOf(net: number, largest: number): number {
  const share = largest > 0 ? Math.abs(net) / largest : 0;
  return net > 0 ? Math.round(16 + 84 * share) : Math.round(30 + 55 * share);
}

export function MonthBlock({ name, row, payers, largest }: MonthBlockProps) {
  const base = 'flex aspect-square min-w-0 flex-col justify-between rounded-[10px] p-2.5 sm:aspect-[3/2]';
  if (!row || isQuietMonth(row)) {
    return (
      <li className={cn(base, 'bg-white/[0.025]')}>
        <span className="text-[11px] font-medium text-ink-dim">{name}</span>
      </li>
    );
  }
  const shade = shadeOf(row.net, largest);
  const bright = row.net > 0 && shade > BRIGHT;
  const colour = row.net > 0 ? 'var(--color-gain)' : 'var(--color-ink-dim)';
  return (
    <li
      className={cn(base, bright ? 'text-on-accent' : 'text-ink')}
      // How deep the shade runs is the month's own result, which no fixed class can know.
      style={{ background: `color-mix(in srgb, ${colour} ${shade}%, transparent)` }}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] font-medium">{name}</span>
        <span className="sm:hidden">
          <PayerDots payers={payers} shown={1} />
        </span>
        <span className="max-sm:hidden">
          <PayerDots payers={payers} shown={2} />
        </span>
      </div>
      <p className="truncate font-semibold tabular-nums">
        <span className="text-xs sm:hidden">{formatShortMoney(row.net)}</span>
        <span className="text-[15px] max-sm:hidden">{formatSignedMoney(row.net)}</span>
      </p>
    </li>
  );
}
