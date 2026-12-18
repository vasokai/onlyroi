import { describe, expect, it } from 'vitest';
import { payoutsNeeded } from './score-result';

describe('payoutsNeeded', () => {
  const result = { payouts: 402.32, fees: 150 };

  it('is what is left to reach the score, to the cent', () => {
    expect(payoutsNeeded(result, 30)).toBe(47.68);
    expect(payoutsNeeded(result, 100)).toBe(1097.68);
  });

  it('is nothing once the score is reached', () => {
    expect(payoutsNeeded(result, 20)).toBe(0);
    expect(payoutsNeeded({ payouts: 450, fees: 150 }, 30)).toBe(0);
  });

  it('rounds the target up, so reaching it really reaches the score', () => {
    expect(payoutsNeeded({ payouts: 0, fees: 33.33 }, 35)).toBe(116.66);
  });
});
