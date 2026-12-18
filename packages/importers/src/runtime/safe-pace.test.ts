import { describe, expect, it } from 'vitest';
import { FIRM_METAS } from '../firms/metas';
import { PACE_FLOOR, safePace } from './safe-pace';

describe('safePace', () => {
  it('opens at one request a second and settles at one every two', () => {
    const pace = safePace({ minIntervalMs: 100, concurrency: 5 });
    expect(pace.concurrency).toBe(1);
    expect(pace.intervalAfter(0)).toBe(1000);
    expect(pace.intervalAfter(PACE_FLOOR.openingRequests - 1)).toBe(1000);
    expect(pace.intervalAfter(PACE_FLOOR.openingRequests)).toBe(2000);
  });

  it('keeps a firm slower than the floor at its own pace', () => {
    expect(safePace({ minIntervalMs: 3000, concurrency: 1 }).intervalAfter(50)).toBe(3000);
  });

  it('leaves no firm declaring a pace it would not be given', () => {
    for (const meta of FIRM_METAS) {
      expect(meta.pace.concurrency, meta.slug).toBe(PACE_FLOOR.concurrency);
      expect(meta.pace.minIntervalMs, meta.slug).toBeGreaterThanOrEqual(PACE_FLOOR.openingIntervalMs);
    }
  });
});
