import { describe, expect, it } from 'vitest';
import { UnexpectedResponseError } from '../../contract/errors';
import { createFakeContext } from '../../testing/fake-context';
import { myfundedperpsCollector } from './collect';
import {
  EVAL_ID,
  FAILED_ID,
  FUNDED_ID,
  SECRETS,
  balanceRow,
  dashboardCore,
  payoutContext,
  payoutRow,
  purchaseRow,
  tradePage,
  tradeRow,
  USER_ID,
} from './fixtures';
import { QUERIES } from './meta';

type Args = { accountId?: string; paginationOpts?: { cursor: string | null; numItems: number } };

const TRADES: Record<string, unknown[]> = {
  [EVAL_ID]: [tradeRow('k17trade0001', EVAL_ID)],
  [FUNDED_ID]: [tradeRow('k17trade0002', FUNDED_ID, { side: 'long' })],
  [FAILED_ID]: [],
};

const CORE: Record<string, unknown> = {
  [EVAL_ID]: dashboardCore(EVAL_ID, { status: 'passed', stage: 'evaluation' }, FUNDED_ID),
  [FUNDED_ID]: dashboardCore(FUNDED_ID, { status: 'active', stage: 'funded' }),
  [FAILED_ID]: dashboardCore(FAILED_ID, { status: 'failed', stage: 'funded' }),
};

function routes(overrides: Record<string, unknown> = {}) {
  return {
    [`convex:${QUERIES.accounts}`]: [balanceRow(EVAL_ID), balanceRow(FUNDED_ID), balanceRow(FAILED_ID)],
    [`convex:${QUERIES.account}`]: (args: Args) => CORE[args.accountId ?? ''],
    [`convex:${QUERIES.trades}`]: (args: Args) => tradePage(TRADES[args.accountId ?? ''] ?? []),
    [`convex:${QUERIES.payouts}`]: (args: Args) =>
      args.accountId === FUNDED_ID ? payoutContext([payoutRow('pay0001', FUNDED_ID)]) : null,
    [`convex:${QUERIES.purchases}`]: tradePage([purchaseRow('FP-AAAA1111-0001', 'paid', ['FP-10000001'])]),
    ...overrides,
  };
}

describe('myfundedperps collect', () => {
  it('reports the trader’s firm login from the trades it reads, outside the records', async () => {
    const context = createFakeContext(routes());
    await myfundedperpsCollector.collect(context);
    expect(new Set(context.logins)).toEqual(new Set([USER_ID]));
  });

  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(routes());
    await myfundedperpsCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of SECRETS) expect(emitted).not.toContain(secret);
    for (const key of [
      'userId',
      'providerTransactionId',
      'riseEmail',
      'anchors',
      'liquidationPrice',
      'fundingReview',
    ]) {
      expect(emitted).not.toContain(`"${key}"`);
    }
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      `account:${EVAL_ID}`,
      `account:${FAILED_ID}`,
      `account:${FUNDED_ID}`,
      'order:FP-AAAA1111-0001',
      'payout:pay0001',
      'trade:k17trade0001',
      'trade:k17trade0002',
    ]);
  });

  it('reads each account from the dashboard query, with the funded account it led to', async () => {
    const context = createFakeContext(routes());
    await myfundedperpsCollector.collect(context);
    const evaluation = context.records.find((record) => record.externalId === EVAL_ID);
    expect(evaluation?.data).toMatchObject({ status: 'passed', stage: 'evaluation', fundedAccountId: FUNDED_ID });
  });

  it('asks for payouts only on a live funded account, since the firm errors on any other', async () => {
    const context = createFakeContext(routes());
    await myfundedperpsCollector.collect(context);
    const asked = context.requests.filter((request) => request.includes(QUERIES.payouts));
    expect(asked).toEqual([`convex:${QUERIES.payouts} {"accountId":"${FUNDED_ID}"}`]);
  });

  it('follows continueCursor until isDone, and drops repeated rows', async () => {
    const trades = (args: Args) => {
      if (args.accountId !== FUNDED_ID) return tradePage([]);
      return args.paginationOpts?.cursor === 'cursor-2'
        ? tradePage([tradeRow('k17trade0003', FUNDED_ID), tradeRow('k17trade0002', FUNDED_ID)])
        : tradePage([tradeRow('k17trade0002', FUNDED_ID)], 'cursor-2', false);
    };
    const context = createFakeContext(routes({ [`convex:${QUERIES.trades}`]: trades }));
    await myfundedperpsCollector.collect(context);
    const calls = context.requests.filter((request) => request.includes(FUNDED_ID) && request.includes('journal'));
    expect(calls).toEqual([
      `convex:${QUERIES.trades} {"accountId":"${FUNDED_ID}","paginationOpts":{"cursor":null,"numItems":100}}`,
      `convex:${QUERIES.trades} {"accountId":"${FUNDED_ID}","paginationOpts":{"cursor":"cursor-2","numItems":100}}`,
    ]);
    const ids = context.records.filter((record) => record.kind === 'trade').map((record) => record.externalId);
    expect(ids).toEqual(['k17trade0002', 'k17trade0003']);
  });

  it('settles ended accounts and skips them on the next run', async () => {
    const first = createFakeContext(routes());
    await myfundedperpsCollector.collect(first);
    expect([...first.settled].sort()).toEqual([EVAL_ID, FAILED_ID].sort());

    const second = createFakeContext(routes(), [EVAL_ID, FAILED_ID]);
    await myfundedperpsCollector.collect(second);
    expect(second.requests.some((request) => request.includes(EVAL_ID) || request.includes(FAILED_ID))).toBe(false);
    expect(second.records.filter((record) => record.kind === 'account').map((record) => record.externalId)).toEqual([
      FUNDED_ID,
    ]);
    expect(second.progressLog.at(-2)).toEqual({ step: 'accounts', done: 3, total: 3 });
  });

  it('fails loudly when a response changes shape', async () => {
    const cases = [
      { [`convex:${QUERIES.accounts}`]: { page: [] } },
      { [`convex:${QUERIES.trades}`]: { items: [] } },
      { [`convex:${QUERIES.trades}`]: { page: [], isDone: false } },
      { [`convex:${QUERIES.payouts}`]: { history: [] } },
      { [`convex:${QUERIES.account}`]: { rules: [] } },
    ];
    for (const override of cases) {
      const context = createFakeContext(routes(override));
      await expect(myfundedperpsCollector.collect(context)).rejects.toBeInstanceOf(UnexpectedResponseError);
    }
  });
});
