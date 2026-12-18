import { cn } from '@onlyroi/ui';

// Two striped masks intersect into a grid of squares; --sq, --gap and --step come from the chart around it.
const GRID =
  '[mask-image:linear-gradient(to_right,#000_var(--sq),transparent_var(--sq)),linear-gradient(to_bottom,#000_var(--sq),transparent_var(--sq))] [mask-size:var(--step)_var(--step)] [mask-composite:intersect]';
// Rounded down to whole squares, so the right edge never shows half of one.
const WIDTH = '[width:round(down,72%,var(--step))]';

const KINDS = {
  payouts: 'bg-gain transition-[filter] duration-200 [mask-position:0_100%] group-hover:brightness-110',
  fees: 'bg-ink-dim [mask-position:0_0]',
} as const;

interface SquareStackProps {
  rows: number;
  kind: keyof typeof KINDS;
}

export function SquareStack({ rows, kind }: SquareStackProps) {
  if (rows === 0) return null;
  return (
    <span
      aria-hidden="true"
      className={cn('block', GRID, WIDTH, KINDS[kind])}
      // The height is the user's own amount in rows of squares, which no fixed class can know.
      style={{ height: `calc(${rows} * var(--step) - var(--gap))` }}
    />
  );
}
