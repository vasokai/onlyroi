import { memo, useMemo } from 'react';
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART } from '../../shared/chart-theme';
import type { CurvePaintIds } from './curve-paint';
import { curveTicks, tickFormatter } from './curve-ticks';
import type { DayPoint } from './daily-series';

export interface CurveHover {
  /** Which day of the series is under the pointer. */
  index: number;
  /** How far across the plot the pointer's day is, in pixels. */
  x: number;
}

interface CurvePlotProps {
  series: readonly DayPoint[];
  /** The value the curve started from, drawn as the dotted line it is read against. */
  base: number;
  paint: CurvePaintIds;
  dotColor: string;
  hovering: boolean;
  onHover(hover: CurveHover | null): void;
}

const hidden = () => null;

// Memoised so that moving the pointer redraws the headline and the paint, not a thousand points.
export const CurvePlot = memo(function CurvePlot({ series, base, paint, dotColor, hovering, onHover }: CurvePlotProps) {
  const data = useMemo(() => [...series], [series]);
  const ticks = useMemo(() => curveTicks(series), [series]);
  const label = useMemo(() => tickFormatter(series), [series]);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        onMouseMove={({ isTooltipActive, activeTooltipIndex, activeCoordinate }) =>
          onHover(
            isTooltipActive && activeCoordinate ? { index: Number(activeTooltipIndex), x: activeCoordinate.x } : null,
          )
        }
        onMouseLeave={() => onHover(null)}
      >
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          ticks={ticks}
          tickFormatter={label}
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          fontSize={11}
          stroke={CHART.axis}
        />
        <YAxis hide domain={['dataMin', 'dataMax']} padding={{ top: 8, bottom: 8 }} />
        <ReferenceLine y={base} stroke={CHART.axis} strokeOpacity={0.5} strokeDasharray="2 5" />
        <Tooltip content={hidden} cursor={{ stroke: CHART.axis, strokeOpacity: 0.6 }} isAnimationActive={false} />
        <Area
          dataKey="net"
          type="monotone"
          stroke={`url(#${paint.stroke})`}
          strokeWidth={2}
          fill={`url(#${hovering ? paint.split : paint.fade})`}
          baseValue="dataMin"
          activeDot={{ r: 4.5, fill: dotColor, stroke: 'var(--roi-ground)', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
});
