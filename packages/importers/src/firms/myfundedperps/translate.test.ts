import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { myfundedperpsCollector } from './collect';
import {
  EVAL_ID,
  FAILED_ID,
  FUNDED_ID,
  balanceRow,
  dashboardCore,
  payoutContext,
  payoutRow,
  purchaseRow,
  tradePage,
  tradeRow,
} from './fixtures';
import { QUERIES } from './meta';
import { myfundedperpsTranslator } from './translate';

const BARE_ID = 'jh7bareddddddddddddddddddddddd4';

const TRADES: Record<string, unknown[]> = {
  [EVAL_ID]: [tradeRow('k17trade0001', EVAL_ID)],
  [FUNDED_ID]: [
    tradeRow('k17trade0002', FUNDED_ID, {
      side: 'long',
      symbol: 'XYZ100',
      realizedPnl: 1324.9446,
      fees: 57.792274,
      funding: -8.439344,
    }),
  ],
};

const CORE: Record<string, unknown> = {
  [EVAL_ID]: dashboardCore(
    EVAL_ID,
    {
      accountNumber: 'FP-10000001',
      stage: 'evaluation',
      status: 'passed',
      startingBalance: 5000,
      passedAt: 1792500000000,
    },
    FUNDED_ID,
  ),
  [FUNDED_ID]: dashboardCore(FUNDED_ID, {
    accountNumber: 'FP-10000002',
    stage: 'funded',
    status: 'active',
    startingBalance: 5000,
  }),
  [FAILED_ID]: dashboardCore(FAILED_ID, {
    accountNumber: 'FP-10000003',
    stage: 'evaluation',
    status: 'failed',
    failedAt: 1792600000000,
    failureReason: 'Max drawdown',
  }),
  [BARE_ID]: { account: { _id: BARE_ID } },
};

async function collected() {
  const context = createFakeContext({
    [`convex:${QUERIES.accounts}`]: [EVAL_ID, FUNDED_ID, FAILED_ID, BARE_ID].map((id) => balanceRow(id)),
    [`convex:${QUERIES.account}`]: (args: { accountId: string }) => CORE[args.accountId],
    [`convex:${QUERIES.trades}`]: (args: { accountId: string }) => tradePage(TRADES[args.accountId] ?? []),
    [`convex:${QUERIES.payouts}`]: (args: { accountId: string }) =>
      args.accountId === FUNDED_ID
        ? payoutContext([
            payoutRow('pay0001', FUNDED_ID),
            payoutRow('pay0002', FUNDED_ID, { grossDebit: null, amount: 40, status: 'pending' }),
            payoutRow('pay0003', FUNDED_ID, { sandbox: true }),
          ])
        : null,
    [`convex:${QUERIES.purchases}`]: tradePage([
      purchaseRow('FP-AAAA1111-0001', 'paid', ['FP-10000001']),
      purchaseRow('FP-BBBB2222-0002', 'failed', [], 5850),
    ]),
  });
  await myfundedperpsCollector.collect(context);
  return myfundedperpsTranslator.translate(context.records);
}

describe('myfundedperps translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('takes the fee from the purchase and marks an account without one as unknown', async () => {
    const dataset = await collected();
    const bought = dataset.challenges.find((challenge) => challenge.externalId === EVAL_ID);
    expect(bought).toMatchObject({ fee: 74, feeSource: 'firm', program: 'Elite 5K Challenge', size: 5000 });
    expect(bought?.accountIds).toEqual([`myfundedperps:${EVAL_ID}`, `myfundedperps:${FUNDED_ID}`]);
    const unpaid = dataset.challenges.find((challenge) => challenge.externalId === FAILED_ID);
    expect(unpaid).toMatchObject({ fee: null, feeSource: 'unknown' });
    expect(dataset.challenges).toHaveLength(3);
  });

  it('maps phase and status, and falls back when the account fields are missing', async () => {
    const dataset = await collected();
    const byId = new Map(dataset.accounts.map((account) => [account.externalId, account]));
    expect(byId.get(EVAL_ID)).toMatchObject({ phase: 'phase1', status: 'passed', endedAt: '2026-10-20T12:40:00.000Z' });
    expect(byId.get(FUNDED_ID)).toMatchObject({ phase: 'funded', status: 'active', endedAt: null });
    expect(byId.get(FAILED_ID)).toMatchObject({
      status: 'failed',
      failReason: 'Max drawdown',
      endedAt: '2026-10-21T16:26:40.000Z',
    });
    expect(byId.get(BARE_ID)).toMatchObject({ phase: 'phase1', status: 'active', failReason: null, size: 0 });
  });

  it('nets fees and funding into trade P&L and maps the side', async () => {
    const dataset = await collected();
    expect(dataset.trades.map((trade) => [trade.ticket, trade.side, trade.symbol, trade.pnl])).toEqual([
      ['k17trade0001', 'sell', 'BTC', 5.94],
      ['k17trade0002', 'buy', 'NAS100', 1258.71],
    ]);
    expect(dataset.trades[0]).toMatchObject({ openedAt: '2026-10-19T14:07:45.303Z', quantity: 0.25 });
  });

  it('splits payouts into the gross debit and the trader share, and drops sandbox payouts', async () => {
    const dataset = await collected();
    expect(
      dataset.payouts.map((payout) => [payout.externalId, payout.status, payout.listedAmount, payout.traderShare]),
    ).toEqual([
      ['pay0001', 'approved', 100.5375, 0.8],
      ['pay0002', 'processing', 40, 1],
    ]);
    expect(dataset.payouts[0]?.accountId).toBe(`myfundedperps:${FUNDED_ID}`);
  });
});
