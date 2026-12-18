import type { FirmPayouts, MonthRow } from '@onlyroi/core';
import { Card, SelectMenu, type SelectOption } from '@onlyroi/ui';
import { useCallback, useMemo, useState } from 'react';
import { COPY } from '../../copy';
import { formatSignedMoney } from '../../format/money';
import { moneyTone } from '../../shared/money-tone';
import { MonthBars } from './month-bars';
import { MonthBlocks } from './month-blocks';
import { toYears } from './month-years';

const NAME = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const MONTH_NAMES = Array.from({ length: 12 }, (_, index) => NAME.format(new Date(Date.UTC(2000, index, 1))));

interface MonthlyCalendarProps {
  rows: readonly MonthRow[];
  /** The firms that paid out in each month, keyed as `2026-07`. */
  payers: ReadonlyMap<string, readonly FirmPayouts[]>;
}

const NO_PAYERS: readonly FirmPayouts[] = [];

export function MonthlyCalendar({ rows, payers }: MonthlyCalendarProps) {
  const text = COPY.overview.months;
  const years = useMemo(() => toYears(rows), [rows]);
  const options = useMemo<SelectOption[]>(
    () =>
      years.map((entry) => ({
        value: entry.year,
        label: entry.year,
        detail: <span className={`text-xs tabular-nums ${moneyTone(entry.net)}`}>{formatSignedMoney(entry.net)}</span>,
      })),
    [years],
  );
  const [chosen, setChosen] = useState<string>();
  const payersOf = useCallback((month: string) => payers.get(month) ?? NO_PAYERS, [payers]);
  // A filter can take the chosen year away; the newest one left is shown then.
  const year = years.find((entry) => entry.year === chosen) ?? years[0];
  if (!year) return null;
  return (
    <Card className="flex flex-col gap-4 p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] leading-[1.3] font-semibold tracking-[-.02em] text-ink">{text.title}</h2>
        <SelectMenu label={text.yearsLabel} value={year.year} options={options} onChange={setChosen} />
      </header>
      <MonthBars year={year} names={MONTH_NAMES} />
      <MonthBlocks year={year} names={MONTH_NAMES} payersOf={payersOf} />
    </Card>
  );
}
