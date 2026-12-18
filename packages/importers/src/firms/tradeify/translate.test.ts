import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { tradeifyCollector } from './collect';
import { scenarioRoutes } from './fixtures';
import { tradeifyTranslator } from './translate';

async function collected() {
  const context = createFakeContext(scenarioRoutes());
  await tradeifyCollector.collect(context);
  return tradeifyTranslator.translate(context.records);
}

const ids = (...logins: string[]) => logins.map((login) => `tradeify:${login}`);

describe('tradeify translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('links each phase to the account that passed last before it opened, and the order to Phase 1', async () => {
    const dataset = await collected();
    expect(dataset.challenges.map((challenge) => challenge.accountIds)).toEqual(
      expect.arrayContaining([ids('3100001', '3100002', '3100003'), ids('3100004'), ids('3100005', '3100006')]),
    );
    expect(dataset.challenges).toHaveLength(3);
    expect(dataset.challenges.find((challenge) => challenge.externalId === '3100001')).toMatchObject({
      program: 'Classic 2-Step $10,000 MT5 FX',
      size: 10000,
      fee: 70.85,
      feeSource: 'firm',
      purchasedAt: '2026-11-01T09:58:00.000Z',
    });
  });

  it('maps phases, statuses and breach reasons', async () => {
    const byLogin = new Map((await collected()).accounts.map((account) => [account.externalId, account]));
    expect(byLogin.get('3100001')).toMatchObject({
      phase: 'phase1',
      status: 'passed',
      failReason: null,
      endedAt: '2026-11-03T11:35:33.000Z',
    });
    expect(byLogin.get('3100002')).toMatchObject({ phase: 'phase2', status: 'passed' });
    expect(byLogin.get('3100003')).toMatchObject({
      phase: 'funded',
      status: 'active',
      endedAt: null,
      balance: 12657.3,
    });
    expect(byLogin.get('3100004')).toMatchObject({ status: 'failed', failReason: 'Daily drawdown' });
    expect(byLogin.get('3100006')).toMatchObject({ status: 'failed', failReason: 'Max drawdown' });
  });

  it('nets swap and commissions into the trade result', async () => {
    const [trade] = (await collected()).trades;
    expect(trade).toMatchObject({ symbol: 'XAUUSD', side: 'sell', quantity: 0.4, pnl: -274.9, stopLoss: null });
  });

  it('lists every payout request with its gross amount, the trader share and its status', async () => {
    const payouts = (await collected()).payouts.map((payout) => [
      payout.externalId,
      payout.status,
      payout.listedAmount,
      payout.traderShare,
      payout.accountId,
    ]);
    expect(payouts).toEqual([
      ['2261', 'approved', 250, 0.8, 'tradeify:3100003'],
      ['2458', 'rejected', 2885, 0.8, 'tradeify:3100003'],
      ['2797', 'processing', 2650, 0.8, 'tradeify:3100003'],
    ]);
  });

  it('ignores the per-account total an earlier version stored', () => {
    const stale = {
      kind: 'payout' as const,
      externalId: 'approved:3100003',
      data: { login: '3100003', approvedPayoutShares: 200, profitSharePercentage: 80 },
    };
    expect(tradeifyTranslator.translate([stale]).payouts).toEqual([]);
  });
});
