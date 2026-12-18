import { describe, expect, it } from 'vitest';
import { UnexpectedResponseError } from '../../contract/errors';
import { createFakeContext } from '../../testing/fake-context';
import { fundednextCollector } from './collect';
import { ACCOUNT_FIELDS, ORDER_FIELDS, PAYOUT_FIELDS, PAYOUT_TOTAL_FIELDS, TRADE_FIELDS } from './fields';
import {
  SECRETS,
  accountItem,
  cycle,
  fakeApi,
  historyPage,
  orderRow,
  payoutRow,
  payoutStats,
  tradeRow,
} from './fixtures';
import { API } from './meta';
import { MAX_PAGES } from './pages';

const P1 = 'Stellar Lite 2-Step Challenge P1 | 10K';
const P2 = 'Stellar Lite 2-Step Challenge P2 | 10K';
const REAL = 'Stellar Lite 2-Step FundedNext Account | 10K';

const active = accountItem({ id: 4100001, login: 12000001, planType: 'Evaluation P2', title: P2, size: 10000 });
const passed = accountItem({
  id: 4100002,
  login: 12000002,
  planType: 'Evaluation P1',
  title: P1,
  size: 10000,
  breachedby: 'Profit Target Reached',
});
const breached = accountItem({
  id: 4100003,
  login: 12000003,
  planType: 'Evaluation Real',
  title: REAL,
  size: 10000,
  breachedby: 'Daily Loss Limit',
});

const trade = (ticket: number, accountId: number, login: number) =>
  tradeRow({
    ticket,
    accountId,
    login,
    side: 'Sell',
    opened: '2026-09-17 15:54:20',
    closed: '2026-09-17 17:09:13',
    profit: -244.5,
  });

function routes(overrides: Partial<Parameters<typeof fakeApi>[0]> = {}) {
  return fakeApi({
    lists: { active: [active], inactive: [passed], breached: [breached, passed] },
    histories: {
      '4100001': [
        historyPage([trade(200100003, 4100001, 12000001)], [cycle(4100001, 12000001, '2026-09-20 10:00:00')]),
      ],
      '4100002': [
        historyPage([trade(200100001, 4100002, 12000002)], [cycle(4100002, 12000002, '2026-09-15 10:55:56')], 1, 2),
        historyPage([trade(200100002, 4100002, 12000002)], [], 2, 2),
      ],
    },
    orders: [
      orderRow({ id: 25600001, login: 12000002, paid: 59.99, createdAt: '15 Sep 2026, 10:43 AM', fundingPackage: P1 }),
    ],
    stats: payoutStats(1, 410.71),
    ...overrides,
  });
}

const ALLOWED_KEYS = new Set<string>([
  ...ACCOUNT_FIELDS,
  ...TRADE_FIELDS,
  ...ORDER_FIELDS,
  ...PAYOUT_FIELDS,
  ...PAYOUT_TOTAL_FIELDS,
  'list_type',
  'cycle_started_at',
  'last_close_time',
  'login',
  'aggregate',
]);

describe('fundednext collect', () => {
  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(routes());
    await fundednextCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of SECRETS) expect(emitted).not.toContain(secret);
    for (const record of context.records) {
      for (const key of Object.keys(record.data)) expect(ALLOWED_KEYS.has(key)).toBe(true);
    }
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:12000001',
      'account:12000002',
      'account:12000003',
      'order:25600001',
      'payout:disbursed-total',
      'trade:12000001:200100003',
      'trade:12000002:200100001',
      'trade:12000002:200100002',
    ]);
  });

  it('reports the trader’s firm login from the account list, even when every account is settled', async () => {
    const context = createFakeContext(routes(), ['12000001', '12000002', '12000003']);
    await fundednextCollector.collect(context);
    expect(new Set(context.logins)).toEqual(new Set(['1000001']));
  });

  it('follows trade pages and keeps the first cycle and the last close on the account', async () => {
    const context = createFakeContext(routes());
    await fundednextCollector.collect(context);
    const account = context.records.find((record) => record.externalId === '12000002');
    expect(account?.data).toMatchObject({ list_type: 'inactive', cycle_started_at: '2026-09-15 10:55:56' });
    expect(context.requests.filter((url) => url.includes('account_id=4100002'))).toHaveLength(2);
    expect(context.progressLog.filter((entry) => entry.step === 'accounts').at(-1)).toEqual({
      step: 'accounts',
      done: 3,
      total: 3,
    });
  });

  it('settles finished accounts and skips them on the next run', async () => {
    const first = createFakeContext(routes());
    await fundednextCollector.collect(first);
    expect([...first.settled].sort()).toEqual(['12000002', '12000003']);

    const second = createFakeContext(routes(), ['12000002', '12000003']);
    await fundednextCollector.collect(second);
    expect(second.requests.some((url) => /account_id=410000[23]/.test(url))).toBe(false);
    expect(second.records.filter((record) => record.kind === 'account').map((record) => record.externalId)).toEqual([
      '12000001',
    ]);
  });

  it('reads payout rows when the list has them, and skips the stats total', async () => {
    const context = createFakeContext(routes({ payouts: [payoutRow(77001, 12000003, 'Disbursed', 410.71)] }));
    await fundednextCollector.collect(context);
    expect(context.records.filter((record) => record.kind === 'payout').map((record) => record.externalId)).toEqual([
      'group-77001',
    ]);
    expect(context.requests.some((url) => url.includes('stats=1'))).toBe(false);
  });

  it('fails loudly when the account list changes shape', async () => {
    const context = createFakeContext({ [`${API}/api/v2/get-accounts`]: { data: [] } });
    await expect(fundednextCollector.collect(context)).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('fails loudly when the trade history changes shape', async () => {
    const context = createFakeContext({ ...routes(), [`${API}/api/v1/trading-history`]: { data: { trades: [] } } });
    await expect(fundednextCollector.collect(context)).rejects.toThrow('Unexpected response shape in step "trades"');
  });

  it('stops paging at the hard cap', async () => {
    const endless = () => historyPage([trade(200100009, 4100001, 12000001)], [], 1, 9999);
    const context = createFakeContext({
      ...routes({ lists: { active: [active] } }),
      [`${API}/api/v1/trading-history`]: endless,
    });
    await fundednextCollector.collect(context);
    expect(context.requests.filter((url) => url.includes('trading-history'))).toHaveLength(MAX_PAGES);
  });
});
