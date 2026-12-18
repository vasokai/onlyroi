import { describe, expect, it } from 'vitest';
import { UnexpectedResponseError } from '../../contract/errors';
import { createFakeContext } from '../../testing/fake-context';
import { the5ersCollector } from './collect';
import { accountRow, purchaseRow, scenarioRoutes, SECRETS } from './fixtures';
import { API } from './meta';
import { PAGE_LIMIT } from './pages';

describe('the5ers collect', () => {
  it('emits only allow-listed fields, and no demo account', async () => {
    const context = createFakeContext(scenarioRoutes());
    await the5ersCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of SECRETS) expect(emitted).not.toContain(secret);
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:26000001',
      'account:26000002',
      'order:ORD-1001',
      'order:ORD-1002',
      'order:ORD-1003',
      'payout:eeeeeeeeeeeeeeeeeeeeeee1',
      'payout:eeeeeeeeeeeeeeeeeeeeeee2',
      'payout:eeeeeeeeeeeeeeeeeeeeeee3',
      'trade:26000001:7001',
      'trade:26000002:7002',
      'trade:26000002:7003',
    ]);
    expect(context.requests.some((url) => url.includes('/26000003'))).toBe(false);
    expect(context.requests.filter((url) => url.startsWith('POST '))).toEqual([]);
  });

  it('asks for trader payouts only, the way the dashboard does', async () => {
    const context = createFakeContext(scenarioRoutes());
    await the5ersCollector.collect(context);
    const payouts = new URL(context.requests.find((url) => url.includes('/payout/paginate')) as string);
    expect(payouts.searchParams.get('filters[type]')).toBe('account');
    expect(payouts.searchParams.get('page')).toBe('1');
  });

  it('reads further pages until the total is reached', async () => {
    const full = Array.from({ length: PAGE_LIMIT }, (_, index) => purchaseRow(`ORD-${index}`, 'completed'));
    const pages = [full, [purchaseRow('ORD-last', 'completed')]];
    const context = createFakeContext({
      ...scenarioRoutes(),
      [`${API}/purchase`]: (url: URL) => ({
        data: { results: pages[Number(url.searchParams.get('page')) - 1] ?? [], total: PAGE_LIMIT + 1 },
      }),
    });
    await the5ersCollector.collect(context);
    expect(context.records.filter((record) => record.kind === 'order')).toHaveLength(PAGE_LIMIT + 1);
  });

  it('settles an ended account and skips it on the next run', async () => {
    const first = createFakeContext(scenarioRoutes());
    await the5ersCollector.collect(first);
    expect([...first.settled]).toEqual(['26000001']);

    const second = createFakeContext(scenarioRoutes(), ['26000001']);
    await the5ersCollector.collect(second);
    expect(second.requests.some((url) => url.includes('/26000001'))).toBe(false);
  });

  it('fails loudly when a list or a row is not what the script reads', async () => {
    const broken: Record<string, unknown>[] = [
      { [`${API}/account/paginate`]: { data: [] } },
      {
        [`${API}/account/paginate`]: {
          data: { results: [{ ...accountRow('1', 'funded', 'active'), tsAccountId: null }] },
        },
      },
      {
        [`${API}/purchase`]: { data: { results: [{ purchaseId: 'ORD-1', status: 'completed', items: [] }], total: 1 } },
      },
      { [`${API}/position/closed/26000002`]: { results: [{ symbol: 'XAUUSD' }], total: 1 } },
      { [`${API}/payout/paginate`]: { data: { results: [{ amount: 5, status: 'paid' }], total: 1 } } },
    ];
    for (const routes of broken) {
      const context = createFakeContext({ ...scenarioRoutes(), ...routes });
      await expect(the5ersCollector.collect(context)).rejects.toBeInstanceOf(UnexpectedResponseError);
    }
  });
});
