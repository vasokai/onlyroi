import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { tradeifyCollector } from './collect';
import { meBody, scenarioRoutes, USER_ID } from './fixtures';
import { API } from './meta';

const SETTLED = ['3100001', '3100002', '3100004', '3100005', '3100006'];

describe('tradeify collect', () => {
  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(
      scenarioRoutes({ password: 'Pa55-secret', investorPassword: 'Inv-secret', name: 'Jane Trader' }),
    );
    await tradeifyCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of [
      'Pa55-secret',
      'Inv-secret',
      'Jane Trader',
      meBody.email,
      meBody.phone,
      meBody._id,
      'dddddddddddddddddddddddd',
      'ffffffffffffffffffffffff',
      'eeeeeeeeeeee',
      'cccccccccccc',
    ]) {
      expect(emitted).not.toContain(secret);
    }
    expect(context.requests.some((url) => url.endsWith('/v1/accounts'))).toBe(false);
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:3100001',
      'account:3100002',
      'account:3100003',
      'account:3100004',
      'account:3100005',
      'account:3100006',
      'order:2000001',
      'order:2000004',
      'order:2000005',
      'payout:2261',
      'payout:2458',
      'payout:2797',
      'trade:3100001:1065001',
    ]);
    expect(context.progressLog.at(-1)).toEqual({ step: 'payouts', done: 3, total: 3 });
    expect(context.requests.filter((url) => url.startsWith('POST '))).toEqual([
      `POST ${API}/payout/user/${USER_ID} ${JSON.stringify({ id: USER_ID, status: 'All' })}`,
    ]);
  });

  it('reports the trader’s firm login on every run, outside the records', async () => {
    const context = createFakeContext(scenarioRoutes(), SETTLED);
    await tradeifyCollector.collect(context);
    expect(context.logins).toEqual([USER_ID]);
  });

  it('settles finished accounts and skips them on the next run', async () => {
    const first = createFakeContext(scenarioRoutes());
    await tradeifyCollector.collect(first);
    expect([...first.settled].sort()).toEqual(SETTLED);

    const second = createFakeContext(scenarioRoutes(), SETTLED);
    await tradeifyCollector.collect(second);
    for (const login of SETTLED) {
      expect(second.requests.some((url) => url.includes(`/v1/accounts/${login}/`))).toBe(false);
    }
    expect(second.records.filter((record) => record.kind === 'account').map((record) => record.externalId)).toEqual([
      '3100003',
    ]);
  });

  it('fails loudly when the account list changes shape', async () => {
    const context = createFakeContext({ [`${API}/v1/accounts-list`]: { data: [] } });
    await expect(tradeifyCollector.collect(context)).rejects.toThrow('Unexpected response shape');
  });

  it('fails loudly when the user id is not where it was', async () => {
    const context = createFakeContext({ ...scenarioRoutes(), [`${API}/auth/v1/me`]: { profile: {} } });
    await expect(tradeifyCollector.collect(context)).rejects.toThrow('Unexpected response shape in step "user"');
  });

  it('treats the error object from a signed-out list as an expired session', async () => {
    const context = createFakeContext({ [`${API}/v1/accounts-list`]: { error: true, message: 'Unauthorized' } });
    await expect(tradeifyCollector.collect(context)).rejects.toThrow('session is missing or expired');
  });
});
