import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { vestMarketsCollector } from './collect';
import { accountId, accountRow, catalogProduct, payoutRow, positionRow, SECRETS } from './fixtures';
import { API } from './meta';

const ACC_1 = accountId(1);
const ACC_2 = accountId(2);

function routes(extra: Record<string, unknown> = {}) {
  return {
    [`${API}/v3/payments/catalog`]: { products: [catalogProduct('Silver', '5000.00000000', '90.00')] },
    [`${API}/v3/capital/accounts/history`]: { accounts: [accountRow(1), accountRow(2, { stage: 2 })], next: null },
    [`${API}/v3/positions`]: (url: URL) =>
      url.searchParams.get('account_id') === ACC_1
        ? { positions: [positionRow(1, ACC_1, 'BTC-PERP', 'long', ['10', '1', '0'])], total: 1 }
        : { positions: [], total: 0 },
    [`${API}/v3/history/payouts`]: { items: [payoutRow(1, ACC_2)], next: null, total: 1 },
    ...extra,
  };
}

describe('vest-markets collect', () => {
  it('reports the trader’s firm login from a position’s orders, outside the records', async () => {
    const context = createFakeContext(routes());
    await vestMarketsCollector.collect(context);
    expect(context.logins).toEqual([SECRETS.user]);
  });

  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(routes());
    await vestMarketsCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of [
      ...Object.values(SECRETS),
      'user_id',
      'payment_id',
      'target_account_id',
      'wallet',
      'orders',
    ]) {
      expect(emitted).not.toContain(secret);
    }
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      `account:${ACC_1}`,
      `account:${ACC_2}`,
      'payout:11110000-0000-4000-8000-000000000001',
      `trade:${ACC_1}:8e000000-0000-4000-8000-000000000001`,
    ]);
    expect(context.records.find((record) => record.kind === 'account')?.data).toMatchObject({
      paid: true,
      list: 'history',
      list_price: 90,
    });
  });

  it('settles finished accounts and skips them on the next run', async () => {
    const first = createFakeContext(routes());
    await vestMarketsCollector.collect(first);
    expect([...first.settled].sort()).toEqual([ACC_1, ACC_2]);
    expect(first.progressLog).toContainEqual({ step: 'accounts', done: 2, total: 2 });

    const second = createFakeContext(routes(), [ACC_1]);
    await vestMarketsCollector.collect(second);
    expect(second.requests.some((url) => url.includes(`account_id=${ACC_1}`))).toBe(false);
    expect(second.records.some((record) => record.externalId === ACC_1)).toBe(false);
    expect(second.records.some((record) => record.externalId === ACC_2)).toBe(true);
  });

  it('reads active accounts when the endpoint answers, and never settles them', async () => {
    const context = createFakeContext(
      routes({ [`${API}/v3/capital/accounts/active`]: { accounts: [accountRow(3, { status: 1 })] } }),
    );
    await vestMarketsCollector.collect(context);
    expect(context.records.find((record) => record.externalId === accountId(3))?.data.list).toBe('active');
    expect(context.settled.has(accountId(3))).toBe(false);
  });

  it('follows position offsets and stops at the total', async () => {
    const context = createFakeContext(
      routes({
        [`${API}/v3/positions`]: (url: URL) => ({
          positions: [positionRow(Number(url.searchParams.get('offset')) / 100, ACC_1, 'BTC-PERP', 'long', [])],
          total: 150,
        }),
      }),
    );
    await vestMarketsCollector.collect(context);
    const offsets = context.requests.filter((url) => url.includes(`account_id=${ACC_1}`)).map((url) => new URL(url));
    expect(offsets.map((url) => url.searchParams.get('offset'))).toEqual(['0', '100']);
  });

  it('asks for the whole history, since any status but failed is refused', async () => {
    const context = createFakeContext(routes());
    await vestMarketsCollector.collect(context);
    const history = context.requests.find((url) => url.includes('/accounts/history'));
    expect(new URL(history ?? '').searchParams.has('status')).toBe(false);
  });

  it('stops following a cursor the server ignores', async () => {
    const context = createFakeContext(
      routes({ [`${API}/v3/capital/accounts/history`]: { accounts: [accountRow(1)], next: 'c2' } }),
    );
    await vestMarketsCollector.collect(context);
    expect(context.requests.filter((url) => url.includes('/accounts/history'))).toHaveLength(2);
  });

  it('fails loudly when a response changes shape', async () => {
    const history = createFakeContext(routes({ [`${API}/v3/capital/accounts/history`]: { items: [] } }));
    await expect(vestMarketsCollector.collect(history)).rejects.toThrow('Unexpected response shape');

    const positions = createFakeContext(routes({ [`${API}/v3/positions`]: { rows: [] } }));
    await expect(vestMarketsCollector.collect(positions)).rejects.toThrow('Unexpected response shape');
  });
});
