import { COPY } from '../../copy';
import { formatDay } from '../../format/date';
import type { HeadlineWidths } from './headline-widths';
import type { DayPoint } from './daily-series';
import { HeadlineFigure } from './headline-figure';
import { receivedBy } from './headline-widths';

const BLOCK = '@max-md:rounded-md @max-md:bg-white/[0.06] @max-md:px-3 @max-md:py-2.5';

interface CurveHeadlineProps {
  /** The day under the pointer, or the latest one. */
  point: DayPoint;
  widths: HeadlineWidths;
  hovering: boolean;
}

export function CurveHeadline({ point, widths, hovering }: CurveHeadlineProps) {
  const text = COPY.overview.curve;
  return (
    <div className="@container">
      {/* Narrow, the result stands alone in the middle and the two that make it sit under it as blocks. */}
      <dl className="items-start gap-x-[clamp(0.75rem,4cqi,1.5rem)] @max-md:grid @max-md:grid-cols-2 @max-md:gap-2 @md:flex">
        <HeadlineFigure
          label={text.net}
          value={point.net}
          size="headline"
          signed
          chars={widths.net}
          following={hovering}
          className="@max-md:col-span-2 @max-md:pb-2 @max-md:text-center"
        />
        <HeadlineFigure
          label={text.gross}
          value={receivedBy(point)}
          size="aside"
          chars={widths.gross}
          following={hovering}
          className={BLOCK}
        />
        <HeadlineFigure
          label={text.fees}
          value={point.fees}
          size="aside"
          chars={widths.fees}
          following={hovering}
          className={BLOCK}
        />
      </dl>
      {/* Always there, so the curve does not jump when the pointer arrives. */}
      <p className="h-4 text-xs text-ink-muted @max-md:mt-1 @max-md:text-center">
        {hovering ? formatDay(new Date(point.time).toISOString()) : null}
      </p>
    </div>
  );
}
