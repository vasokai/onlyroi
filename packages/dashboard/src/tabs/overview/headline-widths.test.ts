import { describe, expect, it } from 'vitest';
import { headlineWidths } from './headline-widths';

describe('headlineWidths', () => {
  it('finds the longest each figure gets along the curve', () => {
    const widths = headlineWidths([
      { time: 0, net: 0, fees: 0 },
      { time: 1, net: -1250.5, fees: 1250.5 },
      { time: 2, net: 300, fees: 1250.5 },
    ]);
    expect(widths).toEqual({ net: '-$1,250.50'.length, gross: '$1,550.50'.length, fees: '$1,250.50'.length });
  });
});
