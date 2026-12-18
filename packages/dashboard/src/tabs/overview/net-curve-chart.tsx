import type { FirmSummary, NetPoint } from '@onlyroi/core';
import { useCallback, useId, useMemo, useState, type ReactNode } from 'react';
import { COPY } from '../../copy';
import { formatDay } from '../../format/date';
import { formatSignedMoney } from '../../format/money';
import { CHART } from '../../shared/chart-theme';
import { ChartViewMenu } from './chart-view-menu';
import type { ChartView } from './chart-views';
import { CurveHeadline } from './curve-headline';
import { CurvePaint, type CurvePaintIds } from './curve-paint';
import { CurvePlot, type CurveHover } from './curve-plot';
import { dailySeries } from './daily-series';
import { FirmSplitFigure } from './firm-split-figure';
import { firmSplits } from './firm-splits';
import { headlineWidths } from './headline-widths';
import { sampleSeries } from './sample-series';

export interface CurveParts {
  /** The figures that follow the pointer. */
  headline: ReactNode;
  plot: ReactNode;
}

interface NetCurveChartProps {
  points: readonly NetPoint[];
  /** Each firm's own figures, for the by-firm view. */
  firms: readonly FirmSummary[];
  /** The last day to draw; today unless the page is filtered to an earlier date. */
  until: Date;
  /** Places the two parts; they share the pointer, so they are made together and laid out apart. */
  children(parts: CurveParts | null): ReactNode;
}

export function NetCurveChart({ points, firms, until, children }: NetCurveChartProps) {
  const text = COPY.overview.curve;
  const id = useId();
  const paint = useMemo<CurvePaintIds>(() => ({ stroke: `${id}stroke`, split: `${id}split`, fade: `${id}fade` }), [id]);
  const [hover, setHover] = useState<CurveHover | null>(null);
  const [chosen, setChosen] = useState<ChartView>('net');
  const splits = useMemo(() => firmSplits(firms), [firms]);
  // One firm's split is the headline again, so the choice only appears from two firms up.
  const choosing = splits.length > 1;
  const view = choosing ? chosen : 'net';
  const series = useMemo(() => sampleSeries(dailySeries(points, until)), [points, until]);
  const widths = useMemo(() => headlineWidths(series), [series]);
  const onHover = useCallback((next: CurveHover | null) => setHover(next), []);
  const onView = useCallback((next: ChartView) => {
    setHover(null);
    setChosen(next);
  }, []);

  const first = series[0];
  const last = series.at(-1);
  if (!first || !last) return children(null);
  const point = (hover ? series[hover.index] : undefined) ?? last;
  const color = CHART[last.net >= first.net ? 'gain' : 'loss'];
  const since = formatDay(new Date(first.time).toISOString());
  const figure =
    view === 'firms' ? (
      <FirmSplitFigure splits={splits} />
    ) : (
      <figure className="relative h-full min-h-56">
        <CurvePaint ids={paint} color={color} splitAt={hover?.x ?? null} />
        <div className="h-full min-h-56" aria-hidden="true">
          <CurvePlot
            series={series}
            base={first.net}
            paint={paint}
            dotColor={color}
            hovering={hover !== null}
            onHover={onHover}
          />
        </div>
        <figcaption className="sr-only">{text.summary(since, formatSignedMoney(last.net - first.net))}</figcaption>
      </figure>
    );
  return children({
    headline: <CurveHeadline point={point} widths={widths} hovering={hover !== null} />,
    plot: choosing ? (
      <div className="flex h-full flex-col gap-2">
        <ChartViewMenu value={view} onChange={onView} className="self-start" />
        <div className="min-h-56 flex-1">{figure}</div>
      </div>
    ) : (
      figure
    ),
  });
}
