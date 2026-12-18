import type { MonthRow } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { toYears } from './month-years';

const month = (key: string, net: number) => ({ month: key, net }) as MonthRow;

describe('toYears', () => {
  it('lays the months out by calendar year, newest first, and totals each year', () => {
    const years = toYears([month('2025-11', -100), month('2025-12', 40), month('2026-01', 300)]);
    expect(years.map((entry) => [entry.year, entry.net])).toEqual([
      ['2026', 300],
      ['2025', -60],
    ]);
    expect(years[0]?.months[0]?.net).toBe(300);
    expect(years[0]?.months[1]).toBeNull();
    expect(years[1]?.months.slice(10).map((row) => row?.net)).toEqual([-100, 40]);
  });
});
