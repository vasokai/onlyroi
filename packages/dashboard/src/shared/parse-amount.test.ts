import { describe, expect, it } from 'vitest';
import { parseAmount } from './parse-amount';

describe('parseAmount', () => {
  it('reads an amount however it was typed', () => {
    expect(parseAmount('70.85')).toBe(70.85);
    expect(parseAmount(' $1,250 ')).toBe(1250);
    expect(parseAmount('0')).toBe(0);
  });

  it('refuses what is not an amount', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('-5')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
  });
});
