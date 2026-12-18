/** Shares a fixed number of blocks between parts by size; any part above nothing keeps one block. */
export function blockCells(parts: readonly number[], count: number): number[] {
  const sum = parts.reduce((total, part) => total + Math.max(0, part), 0);
  if (sum === 0) return parts.map(() => 0);
  const exact = parts.map((part) => (Math.max(0, part) / sum) * count);
  const cells = exact.map(Math.floor);
  let left = count - cells.reduce((total, cell) => total + cell, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest);
  for (const { index } of byRemainder) {
    if (left === 0) break;
    cells[index] = (cells[index] ?? 0) + 1;
    left -= 1;
  }
  parts.forEach((part, index) => {
    if (part <= 0 || cells[index] !== 0) return;
    const largest = cells.indexOf(Math.max(...cells));
    cells[largest] = (cells[largest] ?? 0) - 1;
    cells[index] = 1;
  });
  return cells;
}
