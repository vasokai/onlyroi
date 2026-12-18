import type { TradeStats } from '@onlyroi/core';
import { GlowFrame } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatCount, formatDecimal, formatPercent } from '../../format/number';
import { ResultMoney } from '../../shared/result-money';
import { TradeFigures } from './trade-figures';

const LABEL = 'text-[11px] font-medium tracking-[.09em] text-ink-muted uppercase';
const SECOND = 'text-[28px] leading-tight font-semibold tracking-[-.03em] text-ink tabular-nums';
const NOTE = 'text-xs text-ink-muted';

interface TradeHeadlineProps {
  stats: TradeStats;
  averageR: number | null;
}

export function TradeHeadline({ stats, averageR }: TradeHeadlineProps) {
  const text = COPY.trades;
  const won = stats.count === 0 ? 0 : (stats.wins / stats.count) * 100;
  return (
    <GlowFrame seamless frameClassName="@container/trades" className="p-5 sm:p-6 @max-card-sm/trades:px-0">
      <dl className="grid items-end gap-x-7 gap-y-6 @card-sm/trades:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <dt className={LABEL}>{text.headline.net}</dt>
          <dd className="text-[clamp(2rem,9cqi,2.75rem)] leading-[1.1] font-semibold tracking-[-.04em]">
            <ResultMoney value={stats.net} signed />
          </dd>
        </div>
        <div>
          <dt className={LABEL}>{text.stats.winRate}</dt>
          <dd className={SECOND}>{formatPercent(stats.winRate)}</dd>
          <dd className="mt-2.5">
            <div role="img" aria-label={text.headline.split} className="h-2.5 overflow-hidden rounded-full bg-white/10">
              {/* The share is the user's own, which no fixed class can know. */}
              <div className="h-full rounded-full bg-accent" style={{ width: `${won}%` }} />
            </div>
            <div className={`mt-1.5 flex justify-between ${NOTE}`}>
              <span>{text.headline.won(formatCount(stats.wins))}</span>
              <span>{text.headline.lost(formatCount(stats.losses))}</span>
            </div>
          </dd>
        </div>
        <div>
          <dt className={LABEL}>{text.stats.profitFactor}</dt>
          <dd className={SECOND}>{formatDecimal(stats.profitFactor)}</dd>
          {/* 0.625rem + 0.375rem = the bar's height and gap beside it, so both notes share a line. */}
          <dd className={`mt-2.5 @card-sm/trades:pt-4 ${NOTE}`}>{text.headline.trades(formatCount(stats.count))}</dd>
        </div>
      </dl>
      <TradeFigures stats={stats} averageR={averageR} />
    </GlowFrame>
  );
}
