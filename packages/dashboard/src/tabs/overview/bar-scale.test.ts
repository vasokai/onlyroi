import type { MonthRow } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { barScale } from './bar-scale';

const month = (payouts: number, fees: number) => ({ payouts, fees }) as MonthRow;

describe('barScale', () => {
  it('takes the largest month of each kind, ignoring months outside the history', () => {
    expect(barScale([null, month(400, 50), month(100, 900), null])).toEqual({ payouts: 400, fees: 900 });
    expect(barScale([null, null])).toEqual({ payouts: 0, fees: 0 });
  });
});
