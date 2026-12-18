import { describe, expect, it } from 'vitest';
import { dailySeries } from './daily-series';

const day = (text: string) => Date.parse(`${text}T00:00:00Z`);

describe('dailySeries', () => {
  it('starts at zero the day before, then carries each day forward to the end', () => {
    const series = dailySeries(
      [
        { at: '2026-01-02T08:00:00Z', net: 0, fees: 0 },
        { at: '2026-01-02T09:00:00Z', net: -100, fees: 100 },
        { at: '2026-01-05T12:00:00Z', net: 300, fees: 100 },
      ],
      new Date('2026-01-06T15:00:00Z'),
    );
    expect(series).toEqual([
      { time: day('2026-01-01'), net: 0, fees: 0 },
      { time: day('2026-01-02'), net: -100, fees: 100 },
      { time: day('2026-01-03'), net: -100, fees: 100 },
      { time: day('2026-01-04'), net: -100, fees: 100 },
      { time: day('2026-01-05'), net: 300, fees: 100 },
      { time: day('2026-01-06'), net: 300, fees: 100 },
    ]);
  });

  it('never ends before the last movement, and is empty with nothing to show', () => {
    const series = dailySeries([{ at: '2026-01-05T00:00:00Z', net: 50, fees: 0 }], new Date('2026-01-01T00:00:00Z'));
    expect(series.at(-1)).toEqual({ time: day('2026-01-05'), net: 50, fees: 0 });
    expect(dailySeries([], new Date())).toEqual([]);
  });
});
