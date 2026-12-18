import { describe, expect, it } from 'vitest';
import { UnexpectedResponseError } from '../../contract/errors';
import { createFakeContext } from '../../testing/fake-context';
import { fundedTraderMarketsCollector } from './collect';
import { flightPayload, scenarioRoutes, SECRETS, TRADES_URL } from './fixtures';
import { ORIGIN } from './meta';

describe('fundedtradermarkets collect', () => {
  it('reads every list once and never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(scenarioRoutes());
    await fundedTraderMarketsCollector.collect(context);

    const emitted = JSON.stringify(context.records);
    for (const secret of SECRETS) expect(emitted).not.toContain(secret);
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      'account:FTM-100001',
      'account:FTM-100002',
      'account:FTM-100003',
      'account:FTM-100004',
      'order:900001',
      'order:900002',
      'order:900003',
      'order:900004',
      'payout:2026-10-01T10:00:00.000Z|500|rise',
      'payout:2026-11-01T10:00:00.000Z|250|rise',
      'trade:FTM-100001:t-2',
      'trade:FTM-100004:t-1',
      'trade:FTM-999999:t-3',
    ]);
    expect(context.requests.filter((url) => url.startsWith('POST '))).toEqual([]);
  });

  it('keeps what the full row says of an account when the menu lists it first', async () => {
    const context = createFakeContext(scenarioRoutes());
    await fundedTraderMarketsCollector.collect(context);
    const accounts = context.records.filter((record) => record.kind === 'account');
    expect(accounts).toHaveLength(4);
    for (const account of accounts) {
      expect(account.data['program.label']).toMatch(/Step/);
      expect(account.data['program.startingBalance']).toBeGreaterThan(0);
    }
  });

  it('follows the trade cursor until there is none', async () => {
    const context = createFakeContext(scenarioRoutes());
    await fundedTraderMarketsCollector.collect(context);
    const pages = context.requests.filter((url) => url.startsWith(TRADES_URL)).map((url) => new URL(url).searchParams);
    expect(pages.map((params) => params.get('cursor'))).toEqual([null, 'cursor-2']);
    expect(pages.every((params) => params.get('limit') === '100')).toBe(true);
    expect(context.progressLog.at(-1)).toEqual({ step: 'trades', done: 3, total: null });
  });

  it('accepts an account with nothing yet', async () => {
    const context = createFakeContext({
      [`flight:${ORIGIN}/accounts`]: flightPayload({ accounts: [] }),
      [`flight:${ORIGIN}/billing`]: flightPayload({ purchases: [] }),
      [`flight:${ORIGIN}/rewards`]: flightPayload({ payouts: [] }),
      [TRADES_URL]: { trades: [], nextCursor: null, symbols: [] },
    });
    await fundedTraderMarketsCollector.collect(context);
    expect(context.records).toEqual([]);
  });

  it('fails loudly when a page does not hold its list, as after a redirect to the login page', async () => {
    const routes = { ...scenarioRoutes(), [`flight:${ORIGIN}/accounts`]: flightPayload({ form: 'login' }) };
    await expect(fundedTraderMarketsCollector.collect(createFakeContext(routes))).rejects.toBeInstanceOf(
      UnexpectedResponseError,
    );
  });

  it('fails loudly when the trade list changes shape', async () => {
    const routes = { ...scenarioRoutes(), [TRADES_URL]: { items: [] } };
    await expect(fundedTraderMarketsCollector.collect(createFakeContext(routes))).rejects.toThrow(
      'Unexpected response shape in step "trades"',
    );
  });
});
