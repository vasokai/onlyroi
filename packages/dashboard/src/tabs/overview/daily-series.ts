import { DAY_MS, type NetPoint } from '@onlyroi/core';

export interface DayPoint {
  /** Midnight UTC of the day, in milliseconds. */
  time: number;
  /** The net result as that day ended. */
  net: number;
  /** Challenge fees paid by the end of that day. */
  fees: number;
}

const dayStart = (time: number) => Math.floor(time / DAY_MS) * DAY_MS;

/**
 * One point for every day from the eve of the first movement to `until`, each carrying the last known net.
 * A point a day lets the pointer glide along the curve instead of jumping between the days money moved.
 */
export function dailySeries(points: readonly NetPoint[], until: Date): DayPoint[] {
  const first = points[0];
  if (!first) return [];
  const closing = new Map<number, NetPoint>();
  for (const point of points) closing.set(dayStart(Date.parse(point.at)), point);

  const start = dayStart(Date.parse(first.at)) - DAY_MS;
  const end = Math.max(dayStart(until.getTime()), ...closing.keys());
  const series: DayPoint[] = [];
  let net = 0;
  let fees = 0;
  for (let time = start; time <= end; time += DAY_MS) {
    const closed = closing.get(time);
    if (closed) ({ net, fees } = closed);
    series.push({ time, net, fees });
  }
  return series;
}
