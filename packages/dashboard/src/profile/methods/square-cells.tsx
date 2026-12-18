// 13 squares across the 24-unit box, each 80% of its step.
const STEP = 24 / 13;
const SIZE = STEP * 0.8;

/** A mark built from rows of squares, `#` for each one that is lit, centred in the box. */
export function SquareCells({ rows }: { rows: readonly string[] }) {
  const top = (24 - rows.length * STEP) / 2;
  return (
    <g fill="currentColor" stroke="none" data-fade="">
      {rows.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === '#' ? <rect key={`${x}-${y}`} x={x * STEP} y={top + y * STEP} width={SIZE} height={SIZE} /> : null,
        ),
      )}
    </g>
  );
}
