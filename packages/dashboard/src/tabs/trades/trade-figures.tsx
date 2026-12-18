import type { TradeStats } from '@onlyroi/core';
import type { ReactNode } from 'react';
import { COPY } from '../../copy';
import { formatDecimal } from '../../format/number';
import { ResultMoney } from '../../shared/result-money';

interface TradeFiguresProps {
  stats: TradeStats;
  averageR: number | null;
}

/** The six figures behind the headline, straight on the frame in one row where there is room. */
export function TradeFigures({ stats, averageR }: TradeFiguresProps) {
  const text = COPY.trades.figures;
  return (
    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-5 @card-sm/trades:grid-cols-3 @card-lg/trades:grid-cols-6">
      <Figure label={text.averageWin} value={<ResultMoney value={stats.averageWin} />} />
      <Figure label={text.averageLoss} value={<ResultMoney value={stats.averageLoss} />} />
      <Figure label={text.averageResult} value={<ResultMoney value={stats.averageResult} signed />} />
      <Figure label={text.best} value={<ResultMoney value={stats.best} />} />
      <Figure label={text.worst} value={<ResultMoney value={stats.worst} />} />
      <Figure label={text.averageR} value={<span className="tabular-nums">{formatDecimal(averageR)}</span>} />
    </dl>
  );
}

function Figure({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-medium tracking-[.09em] text-ink-muted uppercase">{label}</dt>
      <dd className="mt-1 text-xl font-semibold tracking-[-.02em] whitespace-nowrap text-ink">{value}</dd>
    </div>
  );
}
