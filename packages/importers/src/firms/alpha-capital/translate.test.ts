import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { alphaCapitalCollector } from './collect';
import { accountRow, accountsPage, detail, envelope, orderRow, payoutRow, tradeRow, trades } from './fixtures';
import { API } from './meta';
import { alphaCapitalTranslator } from './translate';

const ACCOUNTS = `${API}/v2/account-metrics/accounts/`;
const noTrades = (login: string) => ({ [`${API}/${login}/trade-history/alltrades/`]: trades([]) });

async function collected() {
  const context = createFakeContext({
    [ACCOUNTS]: accountsPage([
      accountRow(880001, '7100001', 'Phase 1', 'Success', '2026-09-22T10:00:00Z'),
      accountRow(880002, '7100002', 'Phase 2', 'Success', '2026-09-30T10:00:00Z'),
      accountRow(880003, '7100003', 'Qualified', 'Failed', '2026-10-10T10:00:00Z'),
      accountRow(880011, '7100011', 'Phase 1', 'Success', '2026-08-01T10:00:00Z'),
      accountRow(880012, '7100012', 'Phase 1', 'Success', '2026-08-05T10:00:00Z'),
      accountRow(880021, '7100021', 'Phase 2', 'In Progress', '2026-08-03T10:00:00Z'),
      accountRow(880022, '7100022', 'Phase 2', 'Time Expired', '2026-08-10T10:00:00Z'),
      accountRow(880099, '7100099', 'Competition', 'In Progress', '2026-08-10T10:00:00Z'),
    ]),
    [`${ACCOUNTS}7100001/`]: detail(880001, '7100001', 880002),
    [`${ACCOUNTS}7100002/`]: detail(880002, '7100002', { id: 880003, login_id: '7100003' }),
    [`${ACCOUNTS}7100003/`]: detail(880003, '7100003', null, ['Max daily loss', 'Max overall loss']),
    [`${ACCOUNTS}7100011/`]: detail(880011, '7100011', null),
    [`${ACCOUNTS}7100012/`]: detail(880012, '7100012', null),
    [`${ACCOUNTS}7100021/`]: detail(880021, '7100021', null),
    [`${ACCOUNTS}7100022/`]: detail(880022, '7100022', null),
    [`${ACCOUNTS}7100099/`]: detail(880099, '7100099', null),
    [`${API}/7100001/trade-history/alltrades/`]: trades([
      tradeRow('61000001', '2026-09-23T12:58:39', '2026-09-23T13:30:00', 98.004),
    ]),
    [`${API}/7100003/trade-history/alltrades/`]: trades([
      tradeRow('61000002', '2026-10-14T12:58:39', '2026-10-14T14:00:00', -536.4),
      tradeRow('61000003', '', '2026-10-15T09:15:00', -406.5),
    ]),
    [`${API}/7100099/trade-history/alltrades/`]: trades([tradeRow('61000099', '', '2026-08-11T09:00:00', 5)]),
    ...noTrades('7100002'),
    ...noTrades('7100011'),
    ...noTrades('7100012'),
    ...noTrades('7100021'),
    ...noTrades('7100022'),
    [`${API}/v3/transaction/history/`]: envelope([
      orderRow('0a000000-0000-4000-8000-00000000000a', '7100001', 53.6),
      orderRow('0a000000-0000-4000-8000-00000000000b', '7100011', 40),
      orderRow('hpp_00000000000c', null, 67, 'Payment Pending'),
    ]),
    [`${API}/v2/payouts/history/`]: envelope([
      payoutRow('a1b2c3d4e5', '7100003', 680),
      payoutRow('b1b2c3d4e5', '7100003', 300, 'Rejected'),
      payoutRow('c1b2c3d4e5', '7100003', 120, 'In Progress'),
    ]),
  });
  await alphaCapitalCollector.collect(context);
  return alphaCapitalTranslator.translate(context.records);
}

const account = async (login: string) =>
  (await collected()).accounts.find((candidate) => candidate.externalId === login);

describe('alpha capital translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('maps stage and progress, with the reason an account failed', async () => {
    expect(await account('7100001')).toMatchObject({ phase: 'phase1', status: 'passed', failReason: null });
    expect(await account('7100003')).toMatchObject({
      phase: 'funded',
      status: 'failed',
      failReason: 'Daily drawdown, Max drawdown',
      endedAt: '2026-10-15T09:15:00.000Z',
    });
    expect(await account('7100022')).toMatchObject({ status: 'failed', failReason: 'Time expired' });
    expect(await account('7100021')).toMatchObject({ phase: 'phase2', status: 'active', endedAt: null });
    expect(await account('7100099')).toBeUndefined();
  });

  it('links a chain through an internal id and through an object carrying the login', async () => {
    const dataset = await collected();
    const chain = dataset.challenges.find((challenge) => challenge.externalId === '7100001');
    expect(chain?.accountIds).toEqual(['alpha-capital:7100001', 'alpha-capital:7100002', 'alpha-capital:7100003']);
    expect(chain).toMatchObject({
      fee: 53.6,
      feeSource: 'firm',
      program: 'Alpha Pro 8% $10,000',
      purchasedAt: '2026-09-22T00:00:00.000Z',
    });
  });

  it('pairs passed accounts with no successor by start order, and leaves an unpaid chain without a fee', async () => {
    const dataset = await collected();
    const chains = Object.fromEntries(dataset.challenges.map((challenge) => [challenge.externalId, challenge]));
    expect(Object.keys(chains).sort()).toEqual(['7100001', '7100011', '7100012']);
    expect(chains['7100011']?.accountIds).toEqual(['alpha-capital:7100011', 'alpha-capital:7100021']);
    expect(chains['7100011']).toMatchObject({ fee: 40, feeSource: 'firm' });
    expect(chains['7100012']?.accountIds).toEqual(['alpha-capital:7100012', 'alpha-capital:7100022']);
    expect(chains['7100012']).toMatchObject({ fee: null, feeSource: 'unknown', purchasedAt: null });
  });

  it('reads trade times as UTC, opens a trade with no open time at its close, and keeps net profit', async () => {
    const dataset = await collected();
    expect(dataset.trades.map((trade) => trade.ticket)).toEqual(['61000001', '61000002', '61000003']);
    expect(dataset.trades[0]).toMatchObject({
      accountId: 'alpha-capital:7100001',
      symbol: 'XAUUSD',
      side: 'sell',
      quantity: 0.4,
      openedAt: '2026-09-23T12:58:39.000Z',
      closedAt: '2026-09-23T13:30:00.000Z',
      openPrice: 4140.69,
      stopLoss: null,
      takeProfit: 4100.5,
      pnl: 98,
    });
    expect(dataset.trades[2]).toMatchObject({
      openedAt: '2026-10-15T09:15:00.000Z',
      closedAt: '2026-10-15T09:15:00.000Z',
      openPrice: null,
      pnl: -406.5,
    });
  });

  it('takes the payout amount as paid to the trader', async () => {
    const dataset = await collected();
    expect(dataset.payouts.map((payout) => [payout.status, payout.listedAmount, payout.traderShare])).toEqual([
      ['approved', 680, 1],
      ['rejected', 300, 1],
      ['processing', 120, 1],
    ]);
    expect(dataset.payouts[0]).toMatchObject({
      accountId: 'alpha-capital:7100003',
      requestedAt: '2026-10-26T08:00:00.000Z',
    });
  });
});
