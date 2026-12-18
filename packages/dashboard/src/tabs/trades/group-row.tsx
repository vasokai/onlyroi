import { cn } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatCount, formatPercent } from '../../format/number';
import { ResultMoney } from '../../shared/result-money';
import type { TradeGroup } from './group-order';

interface GroupRowProps {
  label: string;
  group: TradeGroup;
  /** The bar's length, out of a hundred. */
  share: number;
}

export function GroupRow({ label, group: { stats }, share }: GroupRowProps) {
  return (
    <li className="grid grid-cols-[minmax(0,5.5rem)_minmax(0,1fr)_auto] items-center gap-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{label}</p>
        <p className="truncate text-[11px] text-ink-muted">
          {COPY.trades.groupMeta(formatCount(stats.count), formatPercent(stats.winRate))}
        </p>
      </div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-white/8">
        {/* The length is the user's own result, which no fixed class can know. */}
        <div
          className={cn('h-full rounded-full', stats.net >= 0 ? 'bg-accent' : 'bg-ink-muted/60')}
          style={{ width: `${share}%` }}
        />
      </div>
      <ResultMoney value={stats.net} signed className="min-w-[5.5rem] text-right text-sm font-medium" />
    </li>
  );
}
