import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { fundedTraderMarketsCollector } from './collect';
import { scenarioRoutes } from './fixtures';
import { fundedTraderMarketsTranslator } from './translate';
import { phaseOf } from './translate-accounts';
import { toPayout } from './translate-payouts';

async function collected() {
  const context = createFakeContext(scenarioRoutes());
  await fundedTraderMarketsCollector.collect(context);
  return fundedTraderMarketsTranslator.translate(context.records);
}

const ids = (...numbers: string[]) => numbers.map((number) => `fundedtradermarkets:${number}`);

describe('fundedtradermarkets translate', () => {
  it('produces a valid dataset', async () => {
    expect(datasetSchema.safeParse(await collected()).success).toBe(true);
  });

  it('chains the phases of one purchase and charges only completed purchases', async () => {
    const { challenges } = await collected();
    expect(challenges.map((challenge) => challenge.accountIds)).toEqual(
      expect.arrayContaining([ids('FTM-100001', 'FTM-100002', 'FTM-100003'), ids('FTM-100004')]),
    );
    expect(challenges).toHaveLength(2);
    expect(challenges.find((challenge) => challenge.externalId === 'FTM-100001')).toMatchObject({
      program: '2 Step Plus',
      size: 10000,
      fee: 38.8,
      feeSource: 'firm',
      purchasedAt: '2026-08-13T09:55:00.000Z',
    });
  });

  it('ties a purchase to a challenge by size and date when no account names its order', () => {
    // As on a real account seen 13 Dec 2026: no `order` on any row, and sizes written "$$10K" in the page payload.
    const account = (nr: string, label: string, createdAt: string, extra: Record<string, string | null> = {}) => ({
      kind: 'account' as const,
      externalId: nr,
      data: {
        accountNr: nr,
        status: 'BREACHED',
        accountType: 'evaluation',
        createdAt,
        passedAt: null,
        breachedAt: '2026-10-02T11:14:56.385Z',
        'program.label': label,
        'program.startingBalance': 10000,
        ...extra,
      },
    });
    const purchase = (id: string, status: string, createdAt: string) => ({
      kind: 'order' as const,
      externalId: id,
      data: { id, status, programName: '2 Step Plus', accountSize: '$$10K', totalPrice: '38', createdAt },
    });
    const { challenges } = fundedTraderMarketsTranslator.translate([
      account('194217', '2-Step Plus P1 - MetaTrader 5', '2026-08-13T12:40:00.000Z', {
        status: 'UPGRADED',
        passedAt: '2026-09-02T08:17:53.711Z',
        breachedAt: null,
      }),
      account('209130', '2-Step Plus P2 - MetaTrader 5', '2026-09-02T08:18:00.000Z'),
      account('194213', '2-Step Plus P1 - MetaTrader 5', '2026-08-13T12:49:52.330Z'),
      purchase('284701', 'failed', '2026-08-13T12:20:00.000Z'),
      purchase('284698', 'failed', '2026-08-13T12:25:00.000Z'),
      purchase('284690', 'completed', '2026-08-13T12:30:00.000Z'),
      purchase('284679', 'completed', '2026-08-13T12:45:00.000Z'),
      purchase('284668', 'pending', '2026-08-13T12:10:00.000Z'),
    ]);
    // Two challenges, each charged the one purchase that was paid: never a failed or pending one, never both.
    expect(
      challenges.map(({ externalId, program, size, fee, feeSource }) => [externalId, program, size, fee, feeSource]),
    ).toEqual([
      ['194217', '2 Step Plus', 10000, 38, 'firm'],
      ['194213', '2 Step Plus', 10000, 38, 'firm'],
    ]);
    expect(challenges[0]?.accountIds).toEqual(['fundedtradermarkets:194217', 'fundedtradermarkets:209130']);
    expect(new Set(challenges.map((challenge) => challenge.purchasedAt)).size).toBe(2);
  });

  it('maps phases, statuses and end dates', async () => {
    const byNumber = new Map((await collected()).accounts.map((account) => [account.externalId, account]));
    expect(byNumber.get('FTM-100001')).toMatchObject({
      phase: 'phase1',
      status: 'passed',
      endedAt: '2026-08-20T15:00:00.000Z',
    });
    expect(byNumber.get('FTM-100002')).toMatchObject({ phase: 'phase2', status: 'passed' });
    expect(byNumber.get('FTM-100003')).toMatchObject({ phase: 'funded', status: 'active', balance: 10400 });
    expect(byNumber.get('FTM-100004')).toMatchObject({
      phase: 'phase1',
      status: 'failed',
      failReason: 'Breached',
      endedAt: '2026-09-09T05:04:00.000Z',
    });
    expect(phaseOf('evaluation', '3-Step P3 - MetaTrader 5')).toBe('phase3');
  });

  it('reads the share as a percentage or a fraction, and an undecided payout as processing', async () => {
    const { payouts } = await collected();
    expect(
      payouts.map(({ listedAmount, traderShare, status, accountId }) => [listedAmount, traderShare, status, accountId]),
    ).toEqual([
      [500, 0.8, 'approved', null],
      [250, 0.8, 'processing', null],
    ]);
    expect(toPayout('x', { amount: 100, status: 'Rejected' })).toMatchObject({ status: 'rejected', traderShare: 1 });
    expect(toPayout('x', { status: 'Approved' })).toBeNull();
  });

  it('keeps only trades of known accounts, with the side and prices read', async () => {
    const { trades } = await collected();
    expect(trades.map((trade) => trade.ticket).sort()).toEqual(['t-1', 't-2']);
    expect(trades.find((trade) => trade.ticket === 't-1')).toMatchObject({
      accountId: 'fundedtradermarkets:FTM-100004',
      side: 'sell',
      symbol: 'XAUUSD',
      quantity: 0.4,
      pnl: -454,
      stopLoss: null,
      takeProfit: 4420.5,
    });
  });
});
