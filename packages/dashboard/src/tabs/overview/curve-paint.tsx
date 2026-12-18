const FAR = 100_000;
const PASSED = 'var(--roi-ink-dim)';

export interface CurvePaintIds {
  /** The line: coloured up to the pointer, grey after it. */
  stroke: string;
  /** The area under the line while the pointer is on the curve, split the same way. */
  split: string;
  /** The area under the line otherwise: fading out downwards. */
  fade: string;
}

interface CurvePaintProps {
  ids: CurvePaintIds;
  color: string;
  /** Where the pointer is across the plot, in its own pixels; `null` while it is elsewhere. */
  splitAt: number | null;
}

/**
 * The gradients the plot is painted with, kept outside the chart so that following the pointer redraws
 * these few stops and not the chart. They are measured in pixels: a flat line has no box to measure against.
 */
export function CurvePaint({ ids, color, splitAt }: CurvePaintProps) {
  const end = splitAt ?? FAR;
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <linearGradient id={ids.stroke} gradientUnits="userSpaceOnUse" x1="0" x2={end} y1="0" y2="0">
          <stop offset="1" stopColor={color} />
          <stop offset="1" stopColor={PASSED} />
        </linearGradient>
        <linearGradient id={ids.split} gradientUnits="userSpaceOnUse" x1="0" x2={end} y1="0" y2="0">
          <stop offset="1" stopColor={color} stopOpacity={0.14} />
          <stop offset="1" stopColor={PASSED} stopOpacity={0.08} />
        </linearGradient>
        <linearGradient id={ids.fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.24} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
    </svg>
  );
}
