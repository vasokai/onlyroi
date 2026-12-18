import { describe, expect, it } from 'vitest';
import { SessionExpiredError, UnexpectedResponseError } from '../../contract/errors';
import { createFakeContext } from '../../testing/fake-context';
import { e8marketsCollector } from './collect';
import { routes, scenario, SECRETS, tradeNode } from './fixtures';
import { PAGE_SIZE } from './graphql';
import { GRAPHQL } from './meta';
import { GET_ACCOUNTS, GET_ORDERS, GET_TRADE_HISTORY, GET_WITHDRAWALS } from './queries';

const QUERIES = [GET_ACCOUNTS, GET_ORDERS, GET_TRADE_HISTORY, GET_WITHDRAWALS];
const bodiesOf = (requests: string[]) =>
  requests.map((request) => JSON.parse(request.slice(`POST ${GRAPHQL} `.length)));

describe('e8markets collect', () => {
  it('only ever sends read queries, and never asks for credentials or personal fields', () => {
    for (const { query } of QUERIES) {
      expect(query.startsWith('query ')).toBe(true);
      expect(query).not.toMatch(/mutation|password|username|doc_link|signed_at|email|phone/i);
    }
  });

  it('never stores a field outside the allow-lists, even if the server sends one', async () => {
    const context = createFakeContext(routes());
    await e8marketsCollector.collect(context);
    const stored = JSON.stringify(context.records);
    for (const secret of [...SECRETS, 'uuid-']) expect(stored).not.toContain(secret);
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:700001',
      'account:700002',
      'account:700003',
      'order:9001',
      'order:9002',
      'order:9003',
      'order:9004',
      'payout:w-1',
      'payout:w-2',
      'payout:w-3',
      'trade:700001:5001',
      'trade:700001:5002',
    ]);
    expect(context.requests.every((request) => request.startsWith(`POST ${GRAPHQL} `))).toBe(true);
  });

  it('leaves trial and tournament accounts out, and reads trades by the internal account id', async () => {
    const context = createFakeContext(routes());
    await e8marketsCollector.collect(context);
    const bodies = bodiesOf(context.requests);
    expect(bodies.find((body) => body.operationName === 'getAccounts').variables.filter).toEqual({
      account_type_name: { notIn: ['e8trial', 'e8trialone', 'e8tournament', 'e8cr_tournament'] },
    });
    expect(
      bodies.filter((body) => body.operationName === 'getTradeHistory').map((body) => body.variables.filter),
    ).toContainEqual({ account: { eq: 'uuid-700001' }, type: { in: [0, 1] } });
  });

  it('reads a long list page by page until the row count is reached', async () => {
    const data = scenario();
    data.trades['uuid-700001'] = Array.from({ length: PAGE_SIZE * 2 + 5 }, (_, index) =>
      tradeNode(String(6000 + index), { profit: 1, swap: 0, commission: 0, type: 0 }),
    );
    const context = createFakeContext(routes(data));
    await e8marketsCollector.collect(context);
    const starts = bodiesOf(context.requests)
      .filter((body) => body.operationName === 'getTradeHistory' && body.variables.filter.account.eq === 'uuid-700001')
      .map((body) => body.variables.pagination.start);
    expect(starts).toEqual([0, PAGE_SIZE, PAGE_SIZE * 2]);
    expect(context.records.filter((record) => record.kind === 'trade')).toHaveLength(PAGE_SIZE * 2 + 5);
  });

  it('settles finished accounts and skips them on the next run', async () => {
    const first = createFakeContext(routes());
    await e8marketsCollector.collect(first);
    expect([...first.settled].sort()).toEqual(['700001', '700002']);

    const second = createFakeContext(routes(), ['700001', '700002']);
    await e8marketsCollector.collect(second);
    expect(second.records.filter((record) => record.kind === 'account').map((record) => record.externalId)).toEqual([
      '700003',
    ]);
    expect(
      bodiesOf(second.requests)
        .filter((body) => body.operationName === 'getTradeHistory')
        .map((body) => body.variables.filter.account.eq),
    ).toEqual(['uuid-700003']);
  });

  it('fails loudly when a query is refused or a list changes shape', async () => {
    const refused = createFakeContext({ [`POST ${GRAPHQL}`]: { errors: [{ message: 'Cannot query field "x"' }] } });
    await expect(e8marketsCollector.collect(refused)).rejects.toBeInstanceOf(UnexpectedResponseError);

    const reshaped = createFakeContext({ [`POST ${GRAPHQL}`]: { data: { accounts: [] } } });
    await expect(e8marketsCollector.collect(reshaped)).rejects.toThrow('Unexpected response shape in step "accounts"');
  });

  it('reads orders with the query the dashboard sends when the added account field is refused', async () => {
    const answer = routes()[`POST ${GRAPHQL}`];
    const context = createFakeContext({
      [`POST ${GRAPHQL}`]: (body: Parameters<typeof answer>[0] & { query: string }) =>
        body.operationName === 'getOrders' && body.query.includes('accounts { account_id')
          ? { errors: [{ message: 'Cannot query field "account_id"' }] }
          : answer(body),
    });
    await e8marketsCollector.collect(context);
    expect(context.records.some((record) => record.kind === 'order')).toBe(true);
    const sent = bodiesOf(context.requests).filter((body) => body.operationName === 'getOrders');
    expect(sent.map((body) => body.query.includes('accounts { account_id'))).toEqual([true, false]);
  });

  it('reports a signed-out answer as a missing session', async () => {
    const context = createFakeContext({ [`POST ${GRAPHQL}`]: { errors: [{ message: 'Unauthorized' }], data: null } });
    await expect(e8marketsCollector.collect(context)).rejects.toBeInstanceOf(SessionExpiredError);
  });
});
