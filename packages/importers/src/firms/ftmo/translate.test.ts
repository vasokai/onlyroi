import { datasetSchema } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { ftmoCollector } from './collect';
import { scenarioRoutes } from './fixtures';
import { readMoney } from './money';
import { ftmoTranslator } from './translate';
import { phaseOf } from './translate-accounts';
import { toTrade } from './translate-trades';

async function translated() {
  const context = createFakeContext(scenarioRoutes());
  await ftmoCollector.collect(context);
  return ftmoTranslator.translate(context.records);
}

describe('ftmo translate', () => {
  it('produces a valid dataset with no payouts', async () => {
    const dataset = await translated();
    expect(() => datasetSchema.parse(dataset)).not.toThrow();
    expect(dataset.payouts).toEqual([]);
  });

  it('maps each account by its stage, status and result', async () => {
    const { accounts } = await translated();
    expect(
      accounts.map(({ externalId, phase, status, failReason }) => [externalId, phase, status, failReason]),
    ).toEqual([
      ['520000001', 'phase1', 'passed', null],
      ['520000002', 'phase2', 'failed', null],
      ['520000003', 'phase1', 'failed', 'Not continued'],
      ['520000004', 'phase1', 'active', null],
    ]);
    expect(accounts[0]).toMatchObject({
      size: 10_000,
      balance: 11_000,
      startedAt: '2026-01-08T23:00:01.000Z',
      endedAt: '2026-01-20T11:00:00.000Z',
    });
    // No analysis page: dates and balance fall back to the overview.
    expect(accounts[2]).toMatchObject({ startedAt: null, endedAt: '2026-01-30T23:59:59.000Z', balance: 10_000 });
    expect(accounts[3]?.endedAt).toBeNull();
  });

  it('links a passed challenge to the verification that started after it', async () => {
    const { accounts } = await translated();
    expect(accounts.map((account) => account.nextAccountId)).toEqual(['ftmo:520000002', null, null, null]);
  });

  it('gives a chain the purchase of its size paid on or before the day it started', async () => {
    const { challenges } = await translated();
    expect(
      challenges.map(({ externalId, fee, feeSource, accountIds }) => [externalId, fee, feeSource, accountIds]),
    ).toEqual([
      ['520000001', 104.48, 'firm', ['ftmo:520000001', 'ftmo:520000002']],
      // No start date on either: the first takes the one purchase left of its size, the second has none.
      ['520000003', 89, 'firm', ['ftmo:520000003']],
      ['520000004', null, 'unknown', ['ftmo:520000004']],
      ['20000300', 555.38, 'firm', []],
    ]);
    expect(challenges[0]).toMatchObject({ program: 'FTMO', size: 10_000, purchasedAt: '2026-01-09T10:15:00.000Z' });
    expect(challenges[3]?.size).toBe(100_000);
  });

  it('names a challenge with no purchase from what its account says it is', async () => {
    const { challenges } = await translated();
    // The chain no purchase could be tied to is still a two-step challenge, and says so.
    expect(challenges[2]?.program).toBe('2-Step');
    expect(challenges.every((challenge) => challenge.program !== '')).toBe(true);
  });

  it('reads a trade from when it closed, how long it ran and what it made', async () => {
    const { trades } = await translated();
    expect(trades).toHaveLength(3);
    expect(trades[1]).toEqual({
      id: 'ftmo:520000001:9002',
      firm: 'ftmo',
      accountId: 'ftmo:520000001',
      ticket: '9002',
      symbol: 'NAS100',
      side: 'sell',
      quantity: 0.5,
      openedAt: '2026-01-12T14:20:00.000Z',
      openPrice: null,
      closedAt: '2026-01-12T14:30:00.000Z',
      closePrice: null,
      stopLoss: null,
      takeProfit: null,
      pnl: -423.56,
    });
  });

  it('drops a trade without a close time', () => {
    expect(toTrade('1:2', { login: '1', ticket: '2', closedAt: '' })).toBeNull();
  });

  it('guesses a funded account only from the firm’s own wording', () => {
    expect(phaseOf('ftmo_account')).toBe('funded');
    expect(phaseOf('funded')).toBe('funded');
    expect(phaseOf('something_new')).toBe('phase1');
  });
});

describe('ftmo money', () => {
  it('reads the value as minor units', () => {
    expect(readMoney({ 'fee.value': 10448, 'fee.decimal': 2 }, 'fee')).toBe(104.48);
    expect(readMoney({ 'size.value': 1_000_000, 'size.decimal': 2 }, 'size')).toBe(10_000);
  });

  it('leaves a value alone without decimal places, and answers null without a value', () => {
    expect(readMoney({ 'fee.value': 89, 'fee.decimal': 0 }, 'fee')).toBe(89);
    expect(readMoney({}, 'fee')).toBeNull();
  });
});
