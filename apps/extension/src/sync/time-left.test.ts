import { describe, expect, it } from 'vitest';
import { finishTime, pacingFor } from './time-left';

const accounts = (done: number) => ({ step: 'accounts', done, total: 100 });

describe('time left', () => {
  it('has nothing to say until a second update shows the pace', () => {
    const first = pacingFor(accounts(10), null, 0);
    expect(finishTime(accounts(10), first)).toBeNull();
    // 10 more in 20 seconds is 2 seconds each, with 80 to go.
    const second = pacingFor(accounts(20), first, 20_000);
    expect(finishTime(accounts(20), second)).toBe(20_000 + 160_000);
  });

  it('follows a change of pace without jumping to it', () => {
    let pacing = pacingFor(accounts(0), null, 0);
    pacing = pacingFor(accounts(1), pacing, 2_000);
    pacing = pacingFor(accounts(2), pacing, 6_000);
    // One item at 2 seconds, then one at 4: the estimate moves part of the way.
    expect(pacing.perItemMs).toBeCloseTo(2_600);
    for (let done = 3; done <= 12; done += 1) pacing = pacingFor(accounts(done), pacing, 6_000 + (done - 2) * 4_000);
    expect(pacing.perItemMs).toBeGreaterThan(3_900);
  });

  it('is unchanged by an update that counts nothing new, and starts again on a new step', () => {
    const pacing = pacingFor(accounts(5), pacingFor(accounts(4), null, 0), 3_000);
    expect(pacingFor(accounts(5), pacing, 9_000)).toBe(pacing);
    const next = pacingFor({ step: 'payouts', done: 0, total: null }, pacing, 10_000);
    expect(next).toEqual({ step: 'payouts', done: 0, at: 10_000, perItemMs: null });
    expect(finishTime({ step: 'payouts', done: 0, total: null }, next)).toBeNull();
  });
});
