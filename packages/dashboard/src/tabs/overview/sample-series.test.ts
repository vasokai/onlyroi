import { describe, expect, it } from 'vitest';
import type { DayPoint } from './daily-series';
import { sampleSeries } from './sample-series';

const days = (count: number): DayPoint[] =>
  Array.from({ length: count }, (_, index) => ({ time: index, net: index, fees: 0 }));

describe('sampleSeries', () => {
  it('keeps a short series as it is', () => {
    const series = days(10);
    expect(sampleSeries(series, 10)).toBe(series);
  });

  it('spaces a long series out evenly and keeps both ends', () => {
    const sampled = sampleSeries(days(1001), 11);
    expect(sampled.map((point) => point.time)).toEqual([0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]);
  });
});
