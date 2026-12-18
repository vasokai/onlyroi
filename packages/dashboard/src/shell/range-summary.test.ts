import { describe, expect, it } from 'vitest';
import { rangeSummary } from './range-summary';

describe('rangeSummary', () => {
  it('names the range the way it will filter', () => {
    expect(rangeSummary({ from: '', to: '' })).toBe('All time');
    expect(rangeSummary({ from: '2026-06-01', to: '2026-06-30' })).toBe('1 Jun 2026 – 30 Jun 2026');
    expect(rangeSummary({ from: '2026-06-01', to: '2026-06-01' })).toBe('1 Jun 2026');
    expect(rangeSummary({ from: '2026-06-01', to: '' })).toBe('Since 1 Jun 2026');
    expect(rangeSummary({ from: '', to: '2026-06-30' })).toBe('Until 30 Jun 2026');
  });
});
