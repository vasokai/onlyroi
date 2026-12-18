import { describe, expect, it } from 'vitest';
import { retryAfterMs } from './retry-after';

const reply = (value?: string) => new Response(null, { headers: value ? { 'Retry-After': value } : {} });

describe('retryAfterMs', () => {
  it('reads seconds and dates, and is empty for anything else', () => {
    const now = Date.parse('2026-12-07T10:00:00Z');
    expect(retryAfterMs(reply('30'), now)).toBe(30_000);
    expect(retryAfterMs(reply('Mon, 07 Dec 2026 10:01:00 GMT'), now)).toBe(60_000);
    expect(retryAfterMs(reply('soon'), now)).toBeNull();
    expect(retryAfterMs(reply('0'), now)).toBeNull();
    expect(retryAfterMs(reply(), now)).toBeNull();
  });
});
