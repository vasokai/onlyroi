import type { FirmPayouts } from '@onlyroi/core';
import { useMemo } from 'react';
import { COPY } from '../../copy';
import { formatSignedMoney } from '../../format/money';
import { moneyTone } from '../../shared/money-tone';
import { MonthBlock } from './month-block';
import { monthHighlights } from './month-highlights';
import type { YearOfMonths } from './month-years';

interface MonthBlocksProps {
  year: YearOfMonths;
  names: readonly string[];
  payersOf(month: string): readonly FirmPayouts[];
}

export function MonthBlocks({ year, names, payersOf }: MonthBlocksProps) {
  const text = COPY.overview.months;
  const largest = useMemo(() => Math.max(0, ...year.months.map((row) => Math.abs(row?.net ?? 0))), [year]);
  const highlights = useMemo(() => monthHighlights(year.months), [year]);
  const highlight = (index: number | null) => {
    const row = index === null ? null : year.months[index];
    if (index === null || !row) return <span className="text-ink-muted">{COPY.none}</span>;
    return (
      <span className={moneyTone(row.net)}>
        {names[index]} {formatSignedMoney(row.net)}
      </span>
    );
  };
  return (
    <div className="flex flex-col gap-3.5">
      <ol aria-label={text.yearLabel(year.year)} className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
        {year.months.map((row, index) => (
          <MonthBlock
            key={names[index]}
            name={names[index] ?? ''}
            row={row}
            payers={row ? payersOf(row.month) : []}
            largest={largest}
          />
        ))}
      </ol>
      <dl className="grid gap-1 text-[11px] text-ink-muted sm:grid-cols-3 sm:gap-3">
        <div className="flex gap-1.5">
          <dt>{text.best}</dt>
          <dd className="text-xs font-semibold tabular-nums">{highlight(highlights.best)}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>{text.hardest}</dt>
          <dd className="text-xs font-semibold tabular-nums">{highlight(highlights.hardest)}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>{text.paidMonths}</dt>
          <dd className="text-xs font-semibold text-ink tabular-nums">{text.ofMonths(highlights.paidMonths)}</dd>
        </div>
      </dl>
    </div>
  );
}
