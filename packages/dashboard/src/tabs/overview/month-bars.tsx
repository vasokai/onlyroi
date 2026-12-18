import { useMemo } from 'react';
import { COPY } from '../../copy';
import { barScale } from './bar-scale';
import { MonthBar } from './month-bar';
import type { YearOfMonths } from './month-years';

interface MonthBarsProps {
  year: YearOfMonths;
  names: readonly string[];
}

// The square's size and gap, read by every stack; a narrow panel takes smaller squares.
const SQUARES = '[--gap:1px] [--sq:4px] [--step:5px] sm:[--gap:2px] sm:[--sq:6px] sm:[--step:8px]';

export function MonthBars({ year, names }: MonthBarsProps) {
  const text = COPY.overview.months;
  const scale = useMemo(() => barScale(year.months), [year]);
  return (
    <ol aria-label={text.barsLabel(year.year)} className={`grid grid-cols-12 gap-0.5 sm:gap-1.5 ${SQUARES}`}>
      {year.months.map((row, index) => (
        <MonthBar key={names[index]} name={names[index] ?? ''} year={year.year} row={row} scale={scale} />
      ))}
    </ol>
  );
}
