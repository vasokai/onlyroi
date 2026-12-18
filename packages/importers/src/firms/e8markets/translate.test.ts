import { datasetSchema, payoutValue } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { e8marketsCollector } from './collect';
import { orderNode, routes, scenario } from './fixtures';
import { e8marketsTranslator } from './translate';

async function collected(data = scenario()) {
  const context = createFakeContext(routes(data));
  await e8marketsCollector.collect(context);
  return e8marketsTranslator.translate(context.records);
}

const ids = (...numbers: string[]) => numbers.map((number) => `e8markets:${number}`);

describe('e8markets translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('maps phases, states and fail reasons, and links funded to the phase that passed before it', async () => {
    const byNumber = new Map((await collected()).accounts.map((account) => [account.externalId, account]));
    expect(byNumber.get('700001')).toMatchObject({
      phase: 'phase1',
      status: 'passed',
      size: 100000,
      startedAt: '2026-06-01T09:05:00.000Z',
      endedAt: '2026-06-20T18:00:00.000Z',
      nextAccountId: 'e8markets:700002',
    });
    expect(byNumber.get('700002')).toMatchObject({ phase: 'funded', status: 'failed', failReason: 'Max drawdown' });
    expect(byNumber.get('700003')).toMatchObject({ status: 'active', endedAt: null, nextAccountId: null });
  });

  it('gives each purchase its paid order: by the account it names, else the one paid last before it opened', async () => {
    const { challenges } = await collected();
    const byId = new Map(challenges.map((challenge) => [challenge.externalId, challenge]));
    expect(byId.get('700001')).toMatchObject({
      accountIds: ids('700001', '700002'),
      fee: 498,
      feeSource: 'firm',
      purchasedAt: '2026-06-01T09:00:00.000Z',
      program: 'E8 Pro 100K',
    });
    expect(byId.get('700003')).toMatchObject({ accountIds: ids('700003'), fee: 298 });
  });

  it('counts a paid order with no account as money spent, and never a canceled one', async () => {
    const { challenges } = await collected();
    expect(challenges.map((challenge) => challenge.externalId).sort()).toEqual(['700001', '700003', 'order-9004']);
    expect(challenges.find((challenge) => challenge.externalId === 'order-9004')).toMatchObject({
      fee: 198,
      accountIds: [],
    });
    expect(challenges.reduce((sum, challenge) => sum + (challenge.fee ?? 0), 0)).toBe(498 + 298 + 198);
  });

  it('leaves the fee unknown when no paid order can belong to a purchase', async () => {
    const data = scenario();
    data.orders = [orderNode({ number: '9002', state: 'canceled', price: 498, paidAt: null })];
    const { challenges } = await collected(data);
    expect(challenges.map((challenge) => [challenge.fee, challenge.feeSource])).toEqual([
      [null, 'unknown'],
      [null, 'unknown'],
    ]);
  });

  it('values a withdrawal at the amount sent, and at the trader share of the request when none is given', async () => {
    const byId = new Map((await collected()).payouts.map((payout) => [payout.externalId, payout]));
    expect(byId.get('w-1')).toMatchObject({
      status: 'approved',
      accountId: 'e8markets:700002',
      requestedAt: '2026-07-10T10:00:00.000Z',
    });
    expect(payoutValue(byId.get('w-1')!)).toBe(1600);
    expect(byId.get('w-2')?.status).toBe('rejected');
    expect(byId.get('w-3')?.status).toBe('processing');
    expect(payoutValue(byId.get('w-3')!)).toBe(800);
  });

  it('nets swap and commission into each trade and reads the side from its type', async () => {
    const byTicket = new Map((await collected()).trades.map((trade) => [trade.ticket, trade]));
    expect(byTicket.get('5001')).toMatchObject({
      accountId: 'e8markets:700001',
      side: 'buy',
      symbol: 'XAUUSD',
      pnl: 215.7,
      stopLoss: null,
      takeProfit: 2360,
    });
    expect(byTicket.get('5002')).toMatchObject({ side: 'sell', pnl: -82.8 });
  });
});
