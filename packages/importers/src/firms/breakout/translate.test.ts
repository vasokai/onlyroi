import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { breakoutCollector } from './collect';
import { accountCode, accountRow, dashed, openFill, payoutRow, profileRow, roundTrip, USER_ID } from './fixtures';
import { API, TRADE_API } from './meta';
import { breakoutTranslator } from './translate';

const id = (n: number) => `breakout:${accountCode(n)}`;

// 1 active with a closed and an open trade; 2 passed into funded 3; 4 breached, known to the profile list only.
async function translated() {
  const context = createFakeContext({
    [`${API}/users/account`]: { userId: USER_ID },
    [`${API}/users/profile/private/accounts`]: [
      profileRow(1),
      profileRow(2, 'EVALUATION', 'PASSED'),
      profileRow(3, 'FUNDED', 'ACTIVE'),
      profileRow(4, 'EVALUATION', 'BREACHED'),
    ],
    [`${API}/users/prop/trading-accounts`]: (url: URL) =>
      url.searchParams.get('type') === 'EVALUATION'
        ? [accountRow(1), accountRow(2, { status: 'PASSED', balance: 11020, total: 68 })]
        : [accountRow(3, { funded: true, previous: accountCode(2), balance: 10500 })],
    [`${TRADE_API}/trades/history`]: (url: URL) => ({
      result: { trades: url.searchParams.get('account_id') === dashed(1) ? [...roundTrip(1), openFill(2)] : [] },
    }),
    [`${API}/users/trading-withdrawals`]: [
      payoutRow(1, accountCode(3)),
      payoutRow(2, dashed(3), 'IN REVIEW', '100.25'),
      payoutRow(3, 'SOMEONEELSE000000', 'FAILED'),
    ],
  });
  await breakoutCollector.collect(context);
  return breakoutTranslator.translate(context.records);
}

describe('breakout translate', () => {
  it('produces a dataset the core schema accepts', async () => {
    expect(datasetSchema.safeParse(await translated()).success).toBe(true);
  });

  it('reads status, phase and size, and links a funded account to the evaluation before it', async () => {
    const { accounts } = await translated();
    expect(
      accounts.map(({ id: account, phase, status, nextAccountId }) => [account, phase, status, nextAccountId]),
    ).toEqual([
      [id(1), 'phase1', 'active', null],
      [id(2), 'phase1', 'passed', id(3)],
      [id(3), 'funded', 'active', null],
      [id(4), 'phase1', 'failed', null],
    ]);
    expect(accounts[0]).toMatchObject({ size: 10000, balance: 9962.3518, startedAt: '2026-07-01T10:00:00.000Z' });
    expect(accounts[3]).toMatchObject({ size: 0, balance: null, failReason: 'Breached' });
  });

  it('prices each challenge from the order on its first account', async () => {
    const { challenges } = await translated();
    expect(challenges.map(({ program, fee, feeSource, accountIds }) => [program, fee, feeSource, accountIds])).toEqual([
      ['1 Step / Classic $10,000', 85, 'firm', [id(1)]],
      ['1 Step / Classic $10,000', 68, 'firm', [id(2), id(3)]],
      ['$0', null, 'unknown', [id(4)]],
    ]);
  });

  it('pairs a closing fill with the fill that opened it, and leaves an open position out', async () => {
    const { trades } = await translated();
    expect(trades).toHaveLength(1);
    expect(trades[0]).toMatchObject({
      id: `${id(1)}:XOPEN1`,
      accountId: id(1),
      ticket: 'XOPEN1',
      symbol: 'NAS100',
      side: 'buy',
      quantity: 3.3087,
      openPrice: 26141.47828,
      pnl: -37.65,
      openedAt: '2026-07-01T10:00:00.973Z',
      closedAt: '2026-07-01T10:52:26.973Z',
    });
    expect(trades[0]?.closePrice).toBeCloseTo(26140.5561, 4);
  });

  it('counts only a completed payout as paid, and ties one to an account only when it is the trader’s own', async () => {
    const { payouts } = await translated();
    expect(
      payouts.map(({ accountId, status, listedAmount, traderShare }) => [accountId, status, listedAmount, traderShare]),
    ).toEqual([
      [id(3), 'approved', 412.5, 1],
      [id(3), 'processing', 100.25, 1],
      [null, 'rejected', 412.5, 1],
    ]);
  });
});
