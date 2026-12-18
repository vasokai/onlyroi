import { describe, expect, it } from 'vitest';
import { SessionExpiredError } from '../contract/errors';
import { createFirmClient } from './firm-client';
import type { Clock } from './pacer';
import type { TransportResponse } from './transport';

function fakeClock(): Clock & { slept: number[] } {
  let time = 0;
  const slept: number[] = [];
  return {
    slept,
    now: () => time,
    sleep: async (ms) => {
      slept.push(ms);
      time += ms;
    },
  };
}

function client(responses: TransportResponse[], clock = fakeClock()) {
  const urls: string[] = [];
  const made = createFirmClient({
    pace: { minIntervalMs: 1500, concurrency: 1 },
    signal: new AbortController().signal,
    clock,
    random: () => 0,
    transport: async (request) => {
      urls.push(request.type === 'convex-query' ? request.path : request.url);
      return responses.shift() ?? { status: 200, body: null };
    },
  });
  return { made, urls, clock };
}

describe('createFirmClient', () => {
  it('spaces requests by the firm pace when that is slower than the floor', async () => {
    const { made, clock } = client([]);
    await made.getJson('https://api.example/a');
    await made.getJson('https://api.example/b', { page: 2 });
    expect(clock.slept).toEqual([1500]);
  });

  it('retries a fault with a growing wait, then succeeds', async () => {
    const { made, urls, clock } = client([
      { status: 500, body: null },
      { status: 0, body: null },
      { status: 200, body: { ok: true } },
    ]);
    await expect(made.getJson('https://api.example/a')).resolves.toEqual({ ok: true });
    expect(urls).toHaveLength(3);
    expect(clock.slept).toContain(2000);
    expect(clock.slept).toContain(4000);
  });

  it('pauses a whole minute when refused, longer the second time, and stops at the third in a row', async () => {
    const patient = client([
      { status: 429, body: null },
      { status: 503, body: null },
    ]);
    await patient.made.getJson('https://api.example/a');
    expect(patient.clock.slept).toContain(60_000);
    expect(patient.clock.slept).toContain(120_000);

    const refused = client([
      { status: 429, body: null },
      { status: 429, body: null },
      { status: 429, body: null },
    ]);
    await expect(refused.made.getJson('https://api.example/a')).rejects.toThrow('status 429');
    expect(refused.urls).toHaveLength(3);
  });

  it('counts refusals in a row across requests, and starts again after an answer', async () => {
    const { made, clock } = client([
      { status: 429, body: null },
      { status: 200, body: null },
      { status: 429, body: null },
    ]);
    await made.getJson('https://api.example/a');
    await made.getJson('https://api.example/b');
    expect(clock.slept.filter((ms) => ms === 60_000)).toHaveLength(2);
  });

  it('waits as long as the firm asks, and stops when that is longer than a sync should hang', async () => {
    const patient = client([{ status: 429, body: null, retryAfterMs: 90_000 }]);
    await expect(patient.made.getJson('https://api.example/a')).rejects.toThrow();

    const asked = client([{ status: 429, body: null, retryAfterMs: 45_000 }]);
    await asked.made.getJson('https://api.example/a');
    expect(asked.clock.slept).toContain(60_000);
  });

  it('reads a 403 as a missing login at the start, and as the firm stepping in once reading has begun', async () => {
    const start = client([{ status: 403, body: null }]);
    await expect(start.made.getJson('https://api.example/a')).rejects.toBeInstanceOf(SessionExpiredError);
    expect(start.urls).toHaveLength(1);

    const later = client([
      { status: 200, body: null },
      { status: 403, body: null },
      { status: 200, body: 1 },
    ]);
    await later.made.getJson('https://api.example/a');
    await expect(later.made.getJson('https://api.example/b')).resolves.toBe(1);
    expect(later.clock.slept).toContain(60_000);
  });

  it('reports a missing login without retrying', async () => {
    const { made, urls } = client([{ status: 401, body: null }]);
    await expect(made.getJson('https://api.example/a')).rejects.toBeInstanceOf(SessionExpiredError);
    expect(urls).toHaveLength(1);
  });

  it('gives up on a missing endpoint at once', async () => {
    const { made } = client([{ status: 404, body: null }]);
    await expect(made.getJson('https://api.example/a')).rejects.toThrow('status 404');
  });
});
