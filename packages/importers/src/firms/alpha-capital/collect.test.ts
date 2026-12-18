import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { alphaCapitalCollector } from './collect';
import { accountRow, accountsPage, detail, envelope, orderRow, payoutRow, SECRETS, tradeRow, trades } from './fixtures';
import { alphaCapitalMeta, API } from './meta';
import { MAX_PAGES, PAGE_SIZE } from './paging';

const ACCOUNTS = `${API}/v2/account-metrics/accounts/`;
const ORDERS = `${API}/v3/transaction/history/`;
const PAYOUTS = `${API}/v2/payouts/history/`;

function routes(overrides: Record<string, unknown> = {}) {
  return {
    [ACCOUNTS]: accountsPage([
      accountRow(880001, '7100001', 'Phase 1', 'Success', '2026-09-22T10:00:00Z'),
      accountRow(880002, '7100002', 'Phase 2', 'In Progress', '2026-09-30T10:00:00Z'),
    ]),
    [`${ACCOUNTS}7100001/`]: detail(880001, '7100001', 880002),
    [`${ACCOUNTS}7100002/`]: detail(880002, '7100002', null),
    [`${API}/7100001/trade-history/alltrades/`]: trades([
      tradeRow('61000001', '2026-09-23T12:58:39', '2026-09-23T13:30:00', 98),
    ]),
    [`${API}/7100002/trade-history/alltrades/`]: trades([]),
    [ORDERS]: envelope([orderRow('0a000000-0000-4000-8000-00000000000a', '7100001', 53.6)]),
    [PAYOUTS]: envelope([payoutRow('a1b2c3d4e5', '7100003', 680)]),
    ...overrides,
  };
}

describe('alpha capital collect', () => {
  it('paces strictly one request at a time, at most one every three seconds', () => {
    expect(alphaCapitalMeta.pace).toEqual({ concurrency: 1, minIntervalMs: 3000, maxAttempts: 1 });
  });

  it('never emits a password or any other field outside the allow-lists', async () => {
    const context = createFakeContext(routes());
    await alphaCapitalCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    expect(emitted).not.toContain('password');
    for (const secret of SECRETS) expect(emitted).not.toContain(secret);
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:7100001',
      'account:7100002',
      'order:0a000000-0000-4000-8000-00000000000a',
      'payout:a1b2c3d4e5',
      'trade:7100001:61000001',
    ]);
  });

  it('reports the trader’s firm login from each account read, outside the records', async () => {
    const context = createFakeContext(routes());
    await alphaCapitalCollector.collect(context);
    expect(new Set(context.logins)).toEqual(new Set(['55500001']));
    expect(JSON.stringify(context.records)).not.toContain('55500001');
  });

  it('reads the successor id and the hard breaches explicitly', async () => {
    const context = createFakeContext(
      routes({ [`${ACCOUNTS}7100002/`]: detail(880002, '7100002', { id: 880003, login_id: '7100003' }, ['A']) }),
    );
    await alphaCapitalCollector.collect(context);
    const data = context.records.filter((record) => record.kind === 'account').map((record) => record.data);
    expect(data[0]).toMatchObject({ successor_id: '880002', breaches: [] });
    expect(data[1]).toMatchObject({ successor_id: '880003', successor_login: '7100003', breaches: ['A'] });
  });

  it('asks for details, then trades, one account after another, and reports progress', async () => {
    const context = createFakeContext(routes());
    await alphaCapitalCollector.collect(context);
    expect(context.requests.map((url) => new URL(url).pathname)).toEqual([
      '/v2/account-metrics/accounts/',
      '/v2/account-metrics/accounts/7100001/',
      '/7100001/trade-history/alltrades/',
      '/v2/account-metrics/accounts/7100002/',
      '/7100002/trade-history/alltrades/',
      '/v3/transaction/history/',
      '/v2/payouts/history/',
    ]);
    expect(context.requests[1]).toContain('platform=mt5&category=simple');
    expect(context.progressLog.filter((entry) => entry.step === 'accounts').map((entry) => entry.done)).toEqual([
      0, 1, 2,
    ]);
  });

  it('settles finished accounts and skips them on the next run', async () => {
    const first = createFakeContext(routes());
    await alphaCapitalCollector.collect(first);
    expect([...first.settled]).toEqual(['7100001']);

    const second = createFakeContext(routes(), ['7100001']);
    await alphaCapitalCollector.collect(second);
    expect(second.requests.some((url) => url.includes('7100001'))).toBe(false);
    expect(second.records.some((record) => record.externalId === '7100002')).toBe(true);
  });

  it('fails loudly when the account list changes shape', async () => {
    const context = createFakeContext({ [ACCOUNTS]: { accounts: [] } });
    await expect(alphaCapitalCollector.collect(context)).rejects.toThrow('Unexpected response shape');
  });

  it('fails loudly when account details lose account_information', async () => {
    const context = createFakeContext(routes({ [`${ACCOUNTS}7100001/`]: { statistics: {} } }));
    await expect(alphaCapitalCollector.collect(context)).rejects.toThrow('Unexpected response shape in step "account"');
  });

  it('follows a next link on the API, then counts pages when next is not one', async () => {
    const full = Array.from({ length: PAGE_SIZE }, (_, index) => orderRow(`p-${index}`, null, 1, 'Pending'));
    const context = createFakeContext(
      routes({
        [ORDERS]: (url: URL) => {
          if (url.searchParams.get('cursor')) return { ...envelope(full, 'http://elsewhere/'), count: 250 };
          if (url.searchParams.get('page') === '3') return { ...envelope([orderRow('last', null, 1)]), count: 250 };
          return { ...envelope(full, `${ORDERS}?cursor=abc`), count: 250 };
        },
      }),
    );
    await alphaCapitalCollector.collect(context);
    expect(context.requests.filter((url) => url.startsWith(ORDERS))).toHaveLength(3);
    expect(context.records.filter((record) => record.kind === 'order')).toHaveLength(2 * PAGE_SIZE + 1);
  });

  it('stops at the page cap when the firm never reports a last page', async () => {
    const full = Array.from({ length: PAGE_SIZE }, (_, index) => payoutRow(`r-${index}`, '7100001', 1));
    const context = createFakeContext(
      routes({ [ACCOUNTS]: accountsPage([]), [PAYOUTS]: { ...envelope(full, `${PAYOUTS}?x=1`), count: 1_000_000 } }),
    );
    await alphaCapitalCollector.collect(context);
    expect(context.requests.filter((url) => url.startsWith(PAYOUTS))).toHaveLength(MAX_PAGES);
  });
});
