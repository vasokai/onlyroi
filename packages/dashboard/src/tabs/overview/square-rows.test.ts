import { describe, expect, it } from 'vitest';
import { squareRows } from './square-rows';

describe('squareRows', () => {
  it('fills every row for the largest month', () => {
    expect(squareRows(500, 500, 12)).toBe(12);
  });

  it('rounds to whole rows', () => {
    expect(squareRows(250, 500, 12)).toBe(6);
  });

  it('keeps one row for an amount too small to round to one', () => {
    expect(squareRows(1, 10_000, 12)).toBe(1);
  });

  it('draws nothing for nothing', () => {
    expect(squareRows(0, 500, 12)).toBe(0);
    expect(squareRows(10, 0, 12)).toBe(0);
  });
});
