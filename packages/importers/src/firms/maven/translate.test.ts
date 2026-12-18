import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { mavenCollector } from './collect';
import { PHASE1_A, PHASE1_B, PHASE2_A, scenarioRoutes } from './fixtures';
import { mavenTranslator } from './translate';

async function collected() {
  const context = createFakeContext(scenarioRoutes());
  await mavenCollector.collect(context);
  return mavenTranslator.translate(context.records);
}

describe('maven translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('reads money from cents, and each account’s phase and standing', async () => {
    const { accounts } = await collected();
    expect(
      accounts.map((account) => [account.externalId, account.phase, account.status, account.size, account.balance]),
    ).toEqual([
      [PHASE1_A, 'phase1', 'passed', 10000, 10850],
      [PHASE2_A, 'phase2', 'active', 10000, 10120.5],
      [PHASE1_B, 'phase1', 'failed', 50000, 45900],
    ]);
    expect(accounts[0]).toMatchObject({ nextAccountId: `maven:${PHASE2_A}`, endedAt: '2026-12-08T09:00:00.000Z' });
    expect(accounts[1]?.nextAccountId).toBeNull();
  });

  it('makes one challenge per purchase, holding its accounts in order, with the fee left open', async () => {
    const { challenges } = await collected();
    expect(challenges).toHaveLength(2);
    expect(challenges[0]).toMatchObject({
      program: 'MT5 2 Step',
      size: 10000,
      fee: null,
      feeSource: 'unknown',
      purchasedAt: '2026-12-02T17:34:18.051Z',
      accountIds: [`maven:${PHASE1_A}`, `maven:${PHASE2_A}`],
    });
    expect(challenges[1]).toMatchObject({ size: 50000, accountIds: [`maven:${PHASE1_B}`] });
  });

  it('lists the trader’s share of each payout, and reads each status', async () => {
    const { payouts } = await collected();
    expect(payouts.map((payout) => [payout.status, payout.listedAmount, payout.traderShare])).toEqual([
      ['approved', 560, 1],
      ['processing', 210, 1],
      ['rejected', 980, 1],
    ]);
  });

  it('keeps real trades and leaves out a row that is not one', async () => {
    const { trades } = await collected();
    expect(trades.map((trade) => [trade.ticket, trade.side, trade.pnl])).toEqual([
      ['9001', 'buy', 110],
      ['9002', 'sell', -40.5],
      ['9101', 'sell', 120.5],
    ]);
    expect(trades[0]).toMatchObject({
      accountId: `maven:${PHASE1_A}`,
      symbol: 'EURUSD',
      takeProfit: null,
      stopLoss: 1.08,
    });
  });
});
