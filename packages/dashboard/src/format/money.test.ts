import { describe, expect, it } from 'vitest';
import { formatShortMoney } from './money';

describe('formatShortMoney', () => {
  it('shortens thousands to one decimal and keeps smaller amounts whole', () => {
    expect(formatShortMoney(3857.34)).toBe('+$3.9K');
    expect(formatShortMoney(402.32)).toBe('+$402');
    expect(formatShortMoney(-150)).toBe('-$150');
  });
});
