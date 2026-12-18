import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { fundednextCollector } from './collect';
import {
  accountItem,
  cycle,
  fakeApi,
  historyPage,
  orderRow,
  payoutRow,
  payoutStats,
  tradeRow,
  type AccountSpec,
  type FakeApi,
} from './fixtures';
import { fundednextTranslator } from './translate';

const LITE = 'Stellar Lite 2-Step';

interface Spec extends AccountSpec {
  list: 'active' | 'inactive' | 'breached';
  started: string;
  lastClose: string;
}

const spec = (
  id: number,
  phase: 'P1' | 'P2' | 'Real' | 'Free Trial',
  size: number,
  list: Spec['list'],
  breachedby: string | null,
  started: string,
  lastClose: string,
  family = LITE,
): Spec => ({
  id,
  login: id + 7900000,
  planType: phase === 'Free Trial' ? 'Free Trial' : `Evaluation ${phase}`,
  title: `${family} ${phase === 'Real' ? 'FundedNext Account' : `Challenge ${phase}`} | ${size / 1000}K`,
  size,
  list,
  breachedby,
  started,
  lastClose,
});

const SPECS: Spec[] = [
  spec(4100011, 'P1', 10000, 'inactive', 'Profit Target Reached', '2026-09-01 10:00:00', '2026-09-05 14:00:00'),
  spec(4100012, 'P2', 10000, 'inactive', 'Profit Target Reached', '2026-09-06 09:00:00', '2026-09-12 16:30:00'),
  spec(4100013, 'Real', 10000, 'breached', 'Daily Loss Limit', '2026-09-13 08:00:00', '2026-09-14 11:00:00'),
  spec(4100021, 'P1', 10000, 'inactive', 'Profit Target Reached', '2026-09-10 07:00:00', '2026-09-14 12:00:00'),
  spec(4100022, 'P2', 10000, 'active', null, '2026-09-15 06:00:00', '2026-09-16 10:00:00'),
  spec(
    4100031,
    'P1',
    6000,
    'breached',
    'Monthly Loss Limit',
    '2026-09-02 10:00:00',
    '2026-09-03 10:00:00',
    'Stellar 2-Step',
  ),
  spec(4100041, 'P1', 100000, 'inactive', null, '2026-09-04 10:00:00', '2026-09-08 10:00:00', 'Stellar 2-Step'),
  spec(4100051, 'Free Trial', 10000, 'active', null, '2026-09-01 10:00:00', '2026-09-02 10:00:00'),
];

const login = (id: number) => id + 7900000;

function history({ id, started, lastClose }: Spec) {
  const row = tradeRow({
    ticket: id + 196000000,
    accountId: id,
    login: login(id),
    side: 'Sell',
    opened: started.replace(/ \d{2}:/, ' 23:'),
    closed: lastClose,
    profit: -244.5,
    swap: -1.2,
    commission: -3.94,
    sl: 4383.2,
    tp: 0,
  });
  return [historyPage([row], [cycle(id, login(id), started, 'cycle extended'), cycle(id, login(id), started)])];
}

const ORDERS = [
  orderRow({
    id: 25600011,
    login: 12000011,
    paid: 59.99,
    createdAt: '1 Sep 2026, 09:43 AM',
    fundingPackage: `${LITE} Challenge P1 | 10K`,
  }),
  orderRow({
    id: 25600021,
    login: 12000021,
    paid: 59.99,
    createdAt: '10 Sep 2026, 08:15 PM',
    fundingPackage: `${LITE} Challenge P1 | 10K`,
  }),
  orderRow({
    id: 25600031,
    login: 12000031,
    paid: 49.99,
    createdAt: '2 Sep 2026, 12:05 AM',
    fundingPackage: 'Stellar 2-Step Challenge P1 | 6K',
  }),
  orderRow({
    id: 25600041,
    login: 12000041,
    paid: 499,
    createdAt: '4 Sep 2026, 10:00 AM',
    fundingPackage: 'x',
    status: 3,
  }),
  orderRow({ id: 25600099, login: 12000099, paid: 99, createdAt: '4 Sep 2026, 10:00 AM', fundingPackage: 'x' }),
];

async function translated(overrides: Partial<FakeApi> = {}) {
  const lists: Record<string, unknown[]> = { active: [], inactive: [], breached: [] };
  for (const item of SPECS) lists[item.list]?.push(accountItem(item));
  const context = createFakeContext(
    fakeApi({
      lists,
      histories: Object.fromEntries(SPECS.map((item) => [String(item.id), history(item)])),
      orders: ORDERS,
      payouts: [payoutRow(77001, 12000013, 'Disbursed', 410.71), payoutRow(77002, 12000013, 'Requested', 120)],
      ...overrides,
    }),
  );
  await fundednextCollector.collect(context);
  return fundednextTranslator.translate(context.records);
}

const id = (externalId: number) => `fundednext:${externalId}`;

describe('fundednext translate', () => {
  it('produces a valid dataset and leaves non-evaluation accounts out', async () => {
    const dataset = await translated();
    expect(datasetSchema.safeParse(dataset).success).toBe(true);
    expect(dataset.accounts.map((account) => account.externalId)).not.toContain('12000051');
    expect(dataset.trades.map((trade) => trade.accountId)).not.toContain(id(12000051));
  });

  it('maps phase, status and the breach reason', async () => {
    const byLogin = new Map((await translated()).accounts.map((account) => [account.externalId, account]));
    expect(byLogin.get('12000011')).toMatchObject({ phase: 'phase1', status: 'passed', failReason: null });
    expect(byLogin.get('12000013')).toMatchObject({ phase: 'funded', status: 'failed', failReason: 'Daily drawdown' });
    expect(byLogin.get('12000022')).toMatchObject({ phase: 'phase2', status: 'active', endedAt: null });
    expect(byLogin.get('12000031')?.failReason).toBe('Monthly loss limit');
    expect(byLogin.get('12000041')).toMatchObject({ status: 'failed', failReason: 'Closed' });
    expect(byLogin.get('12000011')).toMatchObject({
      size: 10000,
      startedAt: '2026-09-01T10:00:00.000Z',
      endedAt: '2026-09-05T14:00:00.000Z',
    });
  });

  it('pairs passes with the next phase by size and time order', async () => {
    const chains = (await translated()).challenges.map((challenge) => challenge.accountIds);
    expect(chains.sort((a, b) => String(a[0]).localeCompare(String(b[0])))).toEqual([
      [id(12000011), id(12000012), id(12000013)],
      [id(12000021), id(12000022)],
      [id(12000031)],
      [id(12000041)],
    ]);
  });

  it('takes the fee and purchase date from approved purchase orders', async () => {
    const challenges = new Map((await translated()).challenges.map((item) => [item.externalId, item]));
    expect(challenges.get('12000011')).toMatchObject({
      program: 'Stellar Lite 2-Step $10,000',
      fee: 59.99,
      feeSource: 'firm',
      purchasedAt: '2026-09-01T09:43:00.000Z',
    });
    expect(challenges.get('12000021')?.purchasedAt).toBe('2026-09-10T20:15:00.000Z');
    expect(challenges.get('12000031')).toMatchObject({
      program: 'Stellar 2-Step $6,000',
      fee: 49.99,
      purchasedAt: '2026-09-02T00:05:00.000Z',
    });
    expect(challenges.get('12000041')).toMatchObject({
      fee: null,
      feeSource: 'unknown',
      purchasedAt: '2026-09-04T10:00:00.000Z',
    });
  });

  it('keeps trade times as given and nets swap and commission', async () => {
    const trade = (await translated()).trades.find((item) => item.accountId === id(12000011));
    expect(trade).toMatchObject({
      ticket: String(4100011 + 196000000),
      symbol: 'XAUUSD',
      side: 'sell',
      quantity: 0.5,
      openedAt: '2026-09-01T23:00:00.000Z',
      closedAt: '2026-09-05T14:00:00.000Z',
      stopLoss: 4383.2,
      takeProfit: null,
      pnl: -249.64,
    });
  });

  it('drops a stored total once the payout itself is known, so it is not counted twice', () => {
    const { payouts } = fundednextTranslator.translate([
      { kind: 'payout', externalId: 'disbursed-total', data: { count: 1, total: 410.71, aggregate: true } },
      { kind: 'payout', externalId: 'group-1', data: { ...payoutRow(1, 12000013, 'Disbursed', 410.71) } },
    ]);
    expect(payouts.map((payout) => [payout.externalId, payout.listedAmount])).toEqual([['group-1', 410.71]]);
  });

  it('maps payout rows, and falls back to the disbursed total when the list is empty', async () => {
    const listed = (await translated()).payouts;
    expect(listed.map((payout) => [payout.status, payout.listedAmount, payout.accountId, payout.requestedAt])).toEqual([
      ['processing', 120, id(12000013), '2026-10-13T07:40:00.000Z'],
      ['approved', 410.71, id(12000013), '2026-10-13T07:40:00.000Z'],
    ]);

    const total = (await translated({ payouts: [], stats: payoutStats(1, 410.71) })).payouts;
    expect(total).toEqual([
      {
        id: 'fundednext:disbursed-total',
        firm: 'fundednext',
        externalId: 'disbursed-total',
        accountId: null,
        requestedAt: null,
        status: 'approved',
        listedAmount: 410.71,
        traderShare: 1,
      },
    ]);
  });
});
