import { describe, expect, it } from 'vitest';
import { blockCells } from './block-cells';

describe('blockCells', () => {
  it('always fills exactly the blocks asked for', () => {
    expect(blockCells([19, 1, 11], 25).reduce((a, b) => a + b, 0)).toBe(25);
    expect(blockCells([612, 14, 374], 25).reduce((a, b) => a + b, 0)).toBe(25);
  });

  it('shares the blocks by size', () => {
    expect(blockCells([1, 1], 10)).toEqual([5, 5]);
    expect(blockCells([3, 1], 4)).toEqual([3, 1]);
  });

  it('keeps one block for a part too small to round to one', () => {
    expect(blockCells([999, 1], 25)).toEqual([24, 1]);
  });

  it('leaves every block empty when there is nothing to show', () => {
    expect(blockCells([0, 0, 0], 25)).toEqual([0, 0, 0]);
  });
});
