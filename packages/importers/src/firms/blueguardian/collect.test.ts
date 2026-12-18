import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { blueguardianCollector } from './collect';
import { scenarioRoutes, USER_ID } from './fixtures';
import { ACCOUNT_LIST, API } from './meta';

describe('blueguardian collect', () => {
  it('asks for the account list the way the Accounts page does', async () => {
    const context = createFakeContext(scenarioRoutes());
    await blueguardianCollector.collect(context);
    expect(context.requests[0]).toBe(`${API}${ACCOUNT_LIST.path}?status=All&planCategory=All`);
    expect(context.requests.some((url) => url.includes('accounts-list'))).toBe(false);
    expect(context.requests.filter((url) => url.startsWith('POST '))).toEqual([
      `POST ${API}/payout/user/${USER_ID} ${JSON.stringify({ id: USER_ID, status: 'All' })}`,
    ]);
  });

  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(scenarioRoutes({ password: 'Pa55-secret', investorPassword: 'Inv-secret' }));
    await blueguardianCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of ['Pa55-secret', 'Inv-secret', 'jane@example.com', USER_ID]) {
      expect(emitted).not.toContain(secret);
    }
    expect(context.records.filter((record) => record.kind === 'account')).toHaveLength(6);
    expect(context.records.filter((record) => record.kind === 'payout')).toHaveLength(3);
  });

  it('reports the trader’s firm login, outside the records', async () => {
    const context = createFakeContext(scenarioRoutes());
    await blueguardianCollector.collect(context);
    expect(context.logins).toEqual([USER_ID]);
  });

  it('reads nothing from another firm on the same platform', async () => {
    const context = createFakeContext(scenarioRoutes());
    await blueguardianCollector.collect(context);
    for (const request of context.requests) expect(request.replace('POST ', '').startsWith(API)).toBe(true);
  });

  it('fails loudly when the account list changes shape', async () => {
    const context = createFakeContext({ [`${API}${ACCOUNT_LIST.path}`]: { data: [] } });
    await expect(blueguardianCollector.collect(context)).rejects.toThrow('Unexpected response shape');
  });
});
