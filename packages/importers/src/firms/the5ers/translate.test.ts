import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { the5ersCollector } from './collect';
import { scenarioRoutes } from './fixtures';
import { the5ersTranslator } from './translate';

async function collected() {
  const context = createFakeContext(scenarioRoutes());
  await the5ersCollector.collect(context);
  return the5ersTranslator.translate(context.records);
}

describe('the5ers translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('makes one challenge per paid purchase, with the fee in US dollars', async () => {
    const { challenges } = await collected();
    expect(challenges.map((challenge) => challenge.externalId)).toEqual(['ORD-1001', 'ORD-1003']);
    expect(challenges[0]).toMatchObject({
      program: 'High Stakes',
      size: 100000,
      fee: 445.5,
      feeSource: 'firm',
      purchasedAt: '2026-10-05T12:00:00.000Z',
      accountIds: [],
    });
    expect(challenges[1]?.fee).toBe(500);
  });

  it('lists what the trader received, and reads each status', async () => {
    const { payouts } = await collected();
    expect(payouts.map((payout) => [payout.status, payout.listedAmount, payout.traderShare])).toEqual([
      ['approved', 987.65, 1],
      ['processing', 300, 1],
      ['rejected', 987.65, 1],
    ]);
    expect(payouts[0]).toMatchObject({ accountId: 'the5ers:26000002', requestedAt: '2026-11-20T10:00:00.000Z' });
  });

  it('maps accounts and keeps real trades only', async () => {
    const { accounts, trades } = await collected();
    expect(accounts.map((account) => [account.externalId, account.phase, account.status, account.balance])).toEqual([
      ['26000001', 'phase1', 'failed', 94000],
      ['26000002', 'funded', 'active', 101200],
    ]);
    expect(trades.map((trade) => trade.ticket)).toEqual(['7001', '7002']);
    expect(trades[0]).toMatchObject({
      accountId: 'the5ers:26000001',
      side: 'sell',
      symbol: 'XAUUSD',
      quantity: 0.5,
      openPrice: 2650.5,
      closePrice: 2655.1,
      stopLoss: null,
      takeProfit: 2660,
      pnl: -120.46,
    });
  });
});
