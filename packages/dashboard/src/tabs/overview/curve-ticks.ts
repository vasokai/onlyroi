import { DAY_MS } from '@onlyroi/core';

/** Anything laid out by day along the curve's time axis. */
type Timed = { time: number };

const TICKS = 4;
const SHORT_SPAN_DAYS = 200;
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** A few evenly spaced days, set in from both edges so no label is cut off. */
export function curveTicks(series: readonly Timed[]): number[] {
  if (series.length < TICKS * 2) return [];
  const step = series.length / TICKS;
  return Array.from({ length: TICKS }, (_, index) => series[Math.floor(step * (index + 0.5))]?.time ?? 0);
}

/** Days are named within a few months; over longer spans the month and year say enough. */
export function tickFormatter(series: readonly Timed[]): (time: number) => string {
  const span = ((series.at(-1)?.time ?? 0) - (series[0]?.time ?? 0)) / DAY_MS;
  const format = span <= SHORT_SPAN_DAYS ? DAY : MONTH;
  return (time) => format.format(new Date(time));
}
