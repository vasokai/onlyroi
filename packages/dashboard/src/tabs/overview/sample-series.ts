const MAX_POINTS = 90;

/**
 * Evenly spaced days of a long series, always with its first and last. Drawn day by day, years of history
 * are a staircase of cliffs; spaced out, the line can slope from one level to the next.
 */
export function sampleSeries<T>(series: readonly T[], max = MAX_POINTS): readonly T[] {
  if (series.length <= max) return series;
  const step = (series.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, index) => series[Math.round(index * step)] as T);
}
