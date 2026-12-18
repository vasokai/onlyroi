import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { vestMarketsCollector } from './collect';
import { accountId, accountRow, catalogProduct, payoutRow, positionRow } from './fixtures';
import { API } from './meta';
import { vestMarketsTranslator } from './translate';

const id = (n: number) => `vest-markets:${accountId(n)}`;

async function collected() {
  const funded = accountId(2);
  const context = createFakeContext({
    [`${API}/v3/payments/catalog`]: {
      products: [
        catalogProduct('Silver', '5000.00000000', '90.00'),
        catalogProduct('Gold', '10000.00000000', '180.00'),
      ],
    },
    [`${API}/v3/capital/accounts/history`]: {
      accounts: [
        accountRow(1),
        accountRow(2, { stage: 2, capital: '10000.00000000', tier: 'Gold' }),
        accountRow(3, { origin: 'eval_promotion' }),
        accountRow(4, { status: 5, tier: 'Retired' }),
        accountRow(5, { status: 9, tier: 'Unlisted', capital: '2500.00000000', finalEquity: '2600' }),
        accountRow(7, { status: 6, capital: '10000.00000000', tier: 'Gold' }),
        {
          ...accountRow(8, { origin: 'eval_promotion', stage: 2, capital: '10000.00000000', tier: 'Gold' }),
          root_account_id: accountId(7),
        },
      ],
      next: null,
    },
    [`${API}/v3/capital/accounts/active`]: { items: [accountRow(6, { status: 1 })] },
    [`${API}/v3/positions`]: (url: URL) =>
      url.searchParams.get('account_id') === funded
        ? {
            positions: [
              positionRow(1, funded, 'NDX-USD-PERP', 'short', ['120.5', '2.25', '-0.75']),
              positionRow(2, funded, 'BTC-PERP', 'long', ['-10', '1', '11.93']),
              positionRow(3, funded, 'GC-PERP', 'long', ['5', '0.5', '0']),
            ],
            total: 3,
          }
        : { positions: [], total: 0 },
    [`${API}/v3/history/payouts`]: {
      items: [
        payoutRow(1, funded, 'executed', 4),
        payoutRow(2, funded, 'pending', 9),
        payoutRow(3, funded, 'failed', 3),
      ],
      next: null,
      total: 3,
    },
  });
  await vestMarketsCollector.collect(context);
  return vestMarketsTranslator.translate(context.records);
}

describe('vest-markets translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('maps statuses, phases and fail reasons', async () => {
    const { accounts } = await collected();
    const byId = (key: string) => accounts.find((account) => account.id === key);
    expect(byId(id(1))).toMatchObject({
      phase: 'phase1',
      status: 'failed',
      failReason: 'Max drawdown',
      balance: 4688.8972265,
    });
    expect(byId(id(4))?.failReason).toBe('Daily loss limit');
    expect(byId(id(5))?.failReason).toBe('Failed');
    expect(byId(id(6))).toMatchObject({ status: 'active', failReason: null, endedAt: null });
  });

  it('splits an account that reached funded into its evaluation and funded stages', async () => {
    const { accounts, challenges } = await collected();
    const evaluation = accounts.find((account) => account.id === `${id(2)}:step1`);
    expect(evaluation).toMatchObject({
      phase: 'phase1',
      status: 'passed',
      endedAt: '2026-07-04T00:00:00.000Z',
      nextAccountId: id(2),
    });
    expect(accounts.find((account) => account.id === id(2))).toMatchObject({ phase: 'funded', status: 'failed' });
    expect(challenges.find((challenge) => challenge.externalId === accountId(2))?.accountIds).toEqual([
      `${id(2)}:step1`,
      id(2),
    ]);
  });

  it('joins a passed evaluation to the funded account it was promoted to', async () => {
    const { accounts, challenges } = await collected();
    expect(accounts.find((account) => account.id === id(7))).toMatchObject({
      phase: 'phase1',
      status: 'passed',
      failReason: null,
      endedAt: '2026-07-13T00:00:00.000Z',
      nextAccountId: id(8),
    });
    expect(accounts.find((account) => account.id === id(8))).toMatchObject({
      phase: 'funded',
      status: 'failed',
      nextAccountId: null,
    });
    expect(challenges.find((challenge) => challenge.externalId === accountId(7))).toMatchObject({
      fee: 180,
      accountIds: [id(7), id(8)],
    });
    expect(challenges.some((challenge) => challenge.externalId === accountId(8))).toBe(false);
  });

  it('estimates fees from the catalog list price', async () => {
    const { challenges } = await collected();
    const fee = (n: number) => challenges.find((challenge) => challenge.externalId === accountId(n));
    expect(fee(1)).toMatchObject({ fee: 90, feeSource: 'estimate', program: '1 Step Silver $5,000', size: 5000 });
    expect(fee(2)).toMatchObject({ fee: 180, feeSource: 'estimate' });
    expect(fee(3)).toMatchObject({ fee: 0, feeSource: 'estimate' });
    expect(fee(4)).toMatchObject({ fee: 90, feeSource: 'estimate' });
    expect(fee(5)).toMatchObject({ fee: null, feeSource: 'unknown' });
  });

  it('takes the trader amount as received, without splitting it again', async () => {
    const { payouts } = await collected();
    expect(payouts.map((payout) => [payout.status, payout.listedAmount, payout.traderShare, payout.accountId])).toEqual(
      [
        ['approved', 72.1308448, 1, id(2)],
        ['processing', 72.1308448, 1, id(2)],
        ['rejected', 72.1308448, 1, id(2)],
      ],
    );
  });

  it('nets fees and funding into trade P&L and normalises perp symbols', async () => {
    const { trades } = await collected();
    expect(trades.map((trade) => [trade.symbol, trade.side, trade.pnl])).toEqual([
      ['NAS100', 'sell', 117.5],
      ['BTC', 'buy', 0.93],
      ['GC', 'buy', 4.5],
    ]);
    expect(trades[0]).toMatchObject({ accountId: id(2), quantity: 9.2015, stopLoss: null, takeProfit: null });
  });
});
