export interface Block {
  height: number;
  /** Draws the block with its top edge at `y`. */
  draw(y: number): string;
}

/** Sets blocks one under another with a gap, the group centred between `from` and `to`. */
export function flow(blocks: readonly Block[], gap: number, from: number, to: number): string {
  const used = blocks.reduce((sum, block) => sum + block.height, 0) + gap * (blocks.length - 1);
  let y = from + Math.max(0, (to - from - used) / 2);
  let drawn = '';
  for (const block of blocks) {
    drawn += block.draw(y);
    y += block.height + gap;
  }
  return drawn;
}
