import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { mavenCollector } from './collect';
import { PHASE1_A, PHASE1_B, PHASE2_A, scenarioRoutes, USER_ID } from './fixtures';
import { ORIGIN } from './meta';

describe('maven collect', () => {
  it('reads only from the dashboard, and only lists', async () => {
    const context = createFakeContext(scenarioRoutes());
    await mavenCollector.collect(context);
    for (const request of context.requests) expect(request.startsWith(`${ORIGIN}/api/`)).toBe(true);
    expect(context.requests.some((request) => request.startsWith('POST '))).toBe(false);
    expect(context.requests[0]).toBe(`${ORIGIN}/api/trader-accounts`);
  });

  it('emits a challenge per purchase, an account per phase reached, and their trades and payouts', async () => {
    const context = createFakeContext(scenarioRoutes());
    await mavenCollector.collect(context);
    const count = (kind: string) => context.records.filter((record) => record.kind === kind).length;
    expect([count('order'), count('account'), count('trade'), count('payout')]).toEqual([2, 3, 4, 3]);
    const first = context.records.find((record) => record.externalId === PHASE1_A);
    expect(first?.data).toMatchObject({ status: 'PASSED', endDate: '2026-12-08T09:00:00.000Z', phaseNumber: 1 });
  });

  it('never keeps the broker server, the group, a wallet or who the trader is', async () => {
    const context = createFakeContext(scenarioRoutes());
    await mavenCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of [
      'MavenMarkets-Live7',
      'secret-group',
      '0xSECRETWALLET',
      'Jane Trader',
      'ea-magic-77',
      USER_ID,
    ]) {
      expect(emitted).not.toContain(secret);
    }
  });

  it('reports the trader’s firm login, outside the records', async () => {
    const context = createFakeContext(scenarioRoutes());
    await mavenCollector.collect(context);
    expect(context.logins).toEqual([USER_ID]);
  });

  it('asks for trades the way the table does, and skips an account already stored', async () => {
    const context = createFakeContext(scenarioRoutes(), [PHASE1_B]);
    await mavenCollector.collect(context);
    const trades = context.requests.filter((request) => request.includes('/dashboard-service/trades'));
    expect(trades).toHaveLength(2);
    expect(new URL(trades[0] ?? '').searchParams.get('sort')).toBe('[{"key":"createdAt","desc":true}]');
    expect(context.records.some((record) => record.externalId === PHASE1_B)).toBe(false);
    // An ended account is settled once read; the one still running is read again next time.
    expect([...context.settled].sort()).toEqual([PHASE1_A, PHASE1_B].sort());
    expect(context.settled.has(PHASE2_A)).toBe(false);
  });

  it('fails loudly when the challenge list changes shape', async () => {
    const context = createFakeContext({ [`${ORIGIN}/api/trader-accounts`]: { data: [] } });
    await expect(mavenCollector.collect(context)).rejects.toThrow('Unexpected response shape');
  });
});
