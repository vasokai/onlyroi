import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { ftmoCollector } from './collect';
import { BILLINGS, journalUrl, metrixUrl, OVERVIEW, scenarioRoutes, SECRETS } from './fixtures';
import { API } from './meta';

const ENDED = ['520000001', '520000002', '520000003'];

describe('ftmo collect', () => {
  it('reads accounts, their trades and purchases, and nothing outside the allow-lists', async () => {
    const context = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(context);

    expect(context.records.map((record) => `${record.kind}:${record.externalId}`)).toEqual([
      'account:520000001',
      'trade:520000001:9001',
      'trade:520000001:9002',
      'account:520000002',
      'trade:520000002:9003',
      'account:520000003',
      'account:520000004',
      'order:20000400',
      'order:20000300',
      'order:20000201',
      'order:20000202',
    ]);
    const emitted = JSON.stringify(context.records);
    for (const secret of [...SECRETS, 'documents', 'equity', 'region', 'rewardStatus']) {
      expect(emitted).not.toContain(secret);
    }
    expect(context.progressLog.at(-1)).toEqual({ step: 'orders', done: 4, total: 4 });
    expect(context.progressLog).toContainEqual({ step: 'accounts', done: 4, total: 4 });
  });

  it('asks only for days that had trades, and never for the journal without a date', async () => {
    const context = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(context);
    expect(context.requests).toEqual([
      OVERVIEW,
      metrixUrl(520000001),
      journalUrl(520000001, '2026-01-12'),
      metrixUrl(520000002),
      journalUrl(520000002, '2026-01-21'),
      metrixUrl(520000003),
      BILLINGS,
    ]);
    expect(context.requests.some((url) => url.endsWith('/calendar'))).toBe(false);
  });

  it('keeps an account whose analysis page is missing, with what the overview says', async () => {
    const context = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(context);
    const bare = context.records.find((record) => record.externalId === '520000003');
    expect(bare?.data).toMatchObject({ type: 'challenge', result: 'ignored' });
    expect(bare?.data).not.toHaveProperty('info.accountStart');
  });

  it('leaves free trials out', async () => {
    const context = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(context);
    expect(context.records.some((record) => record.externalId.startsWith('520000009'))).toBe(false);
    expect(context.requests).not.toContain(metrixUrl(520000009));
  });

  it('settles ended accounts and skips them on the next run', async () => {
    const first = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(first);
    expect([...first.settled].sort()).toEqual(ENDED);

    const second = createFakeContext(scenarioRoutes(), ENDED);
    await ftmoCollector.collect(second);
    expect(second.requests).toEqual([OVERVIEW, BILLINGS]);
    expect(second.records.filter((record) => record.kind !== 'order').map((record) => record.externalId)).toEqual([
      '520000004',
    ]);
  });

  it('fails loudly when the account overview changes shape', async () => {
    const context = createFakeContext({ ...scenarioRoutes(), [OVERVIEW]: { accounts: [] } });
    await expect(ftmoCollector.collect(context)).rejects.toThrow('Unexpected response shape in step "accounts"');
  });

  it('fails loudly when a journal day changes shape', async () => {
    const routes = { ...scenarioRoutes(), [journalUrl(520000001, '2026-01-12')]: { data: [] } };
    await expect(ftmoCollector.collect(createFakeContext(routes))).rejects.toThrow(
      'Unexpected response shape in step "trades"',
    );
  });

  it('fails loudly when the billing list changes shape', async () => {
    const context = createFakeContext({ ...scenarioRoutes(), [BILLINGS]: [] });
    await expect(ftmoCollector.collect(context)).rejects.toThrow('Unexpected response shape in step "orders"');
  });

  it('only talks to the FTMO gateway', async () => {
    const context = createFakeContext(scenarioRoutes());
    await ftmoCollector.collect(context);
    expect(context.requests.every((url) => url.startsWith(`${API}/api/v1/`))).toBe(true);
  });
});
