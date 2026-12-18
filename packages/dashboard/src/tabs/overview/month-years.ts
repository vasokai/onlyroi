import { roundMoney, type MonthRow } from '@onlyroi/core';

const MONTHS_IN_YEAR = 12;

export interface YearOfMonths {
  year: string;
  /** January to December; `null` where the history does not reach. */
  months: (MonthRow | null)[];
  net: number;
}

/** The monthly rows as calendar years, newest first, each with a place for all twelve months. */
export function toYears(rows: readonly MonthRow[]): YearOfMonths[] {
  const years = new Map<string, YearOfMonths>();
  for (const row of rows) {
    const year = row.month.slice(0, 4);
    const entry = years.get(year) ?? { year, months: Array.from({ length: MONTHS_IN_YEAR }, () => null), net: 0 };
    entry.months[Number(row.month.slice(5, 7)) - 1] = row;
    entry.net = roundMoney(entry.net + row.net);
    years.set(year, entry);
  }
  return [...years.values()].sort((a, b) => b.year.localeCompare(a.year));
}
