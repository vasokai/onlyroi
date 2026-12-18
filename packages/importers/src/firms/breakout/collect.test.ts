import { describe, expect, it } from 'vitest';
import { createFakeContext } from '../../testing/fake-context';
import { breakoutCollector } from './collect';
import { FILL_LIMIT } from './collect-fills';
import { accountCode, accountRow, dashed, payoutRow, profileRow, roundTrip, SECRETS, USER_ID } from './fixtures';
import { API, TRADE_API } from './meta';

const ACC_1 = accountCode(1);
const ACC_2 = accountCode(2);

function routes(extra: Record<string, unknown> = {}) {
  return {
    [`${API}/users/account`]: { userId: USER_ID, email: SECRETS.email },
    [`${API}/users/profile/private/accounts`]: [profileRow(1), profileRow(2, 'EVALUATION', 'BREACHED')],
    [`${API}/users/prop/trading-accounts`]: (url: URL) =>
      url.searchParams.get('type') === 'EVALUATION' ? [accountRow(1), accountRow(2, { status: 'BREACHED' })] : [],
    [`${TRADE_API}/trades/history`]: (url: URL) => ({
      result: { trades: url.searchParams.get('account_id') === dashed(1) ? roundTrip(1) : [] },
      errors: [],
    }),
    [`${API}/users/trading-withdrawals`]: [payoutRow(1, ACC_1)],
    ...extra,
  };
}

describe('breakout collect', () => {
  it('reports the trader’s firm login outside the records', async () => {
    const context = createFakeContext(routes());
    await breakoutCollector.collect(context);
    expect(context.logins).toEqual([USER_ID]);
  });

  it('never emits a field outside the allow-lists', async () => {
    const context = createFakeContext(routes());
    await breakoutCollector.collect(context);
    const emitted = JSON.stringify(context.records);
    for (const secret of [...Object.values(SECRETS), USER_ID, 'email', 'primaryPassword', 'wallet', 'customerId']) {
      expect(emitted).not.toContain(secret);
    }
    expect(context.records.map((record) => `${record.kind}:${record.externalId}`).sort()).toEqual([
      `account:${ACC_1}`,
      `account:${ACC_2}`,
      'payout:11110000-0000-4000-8000-000000000001',
      `trade:${ACC_1}:XCLOSE1`,
      `trade:${ACC_1}:XOPEN1`,
    ]);
    expect(context.records.find((record) => record.externalId === ACC_1)?.data).toMatchObject({
      accountPhase: '1',
      order: { total: 85, productName: '1 Step / Classic' },
    });
  });

  it('asks the terminal for fills by the dashed code, the way the terminal does', async () => {
    const context = createFakeContext(routes());
    await breakoutCollector.collect(context);
    const asked = context.requests.filter((url) => url.includes('/trades/history')).map((url) => new URL(url));
    expect(asked.map((url) => url.searchParams.get('account_id'))).toEqual([dashed(1), dashed(2)]);
    expect(asked[0]?.searchParams.get('limit')).toBe(String(FILL_LIMIT));
  });

  it('settles a breached account and skips it on the next run', async () => {
    const first = createFakeContext(routes());
    await breakoutCollector.collect(first);
    expect([...first.settled]).toEqual([ACC_2]);

    const second = createFakeContext(routes(), [ACC_2]);
    await breakoutCollector.collect(second);
    expect(second.requests.some((url) => url.includes(encodeURIComponent(dashed(2))))).toBe(false);
    expect(second.records.some((record) => record.externalId === ACC_2)).toBe(false);
  });

  it('keeps an account only the profile list still names', async () => {
    const context = createFakeContext(
      routes({ [`${API}/users/profile/private/accounts`]: [profileRow(1), profileRow(3, 'EVALUATION', 'BREACHED')] }),
    );
    await breakoutCollector.collect(context);
    expect(context.records.find((record) => record.externalId === accountCode(3))?.data).toEqual({
      accountNumber: accountCode(3),
      accountType: 'EVALUATION',
      accountStatus: 'BREACHED',
      accountPhase: '1',
      date: '2026-07-03T10:00:00.000000Z',
    });
  });

  it('refuses a payout row that is not the shape the table reads, after storing the rest', async () => {
    const context = createFakeContext(
      routes({ [`${API}/users/trading-withdrawals`]: [payoutRow(1, ACC_1, 'COMPLETED', { value: 412.5 })] }),
    );
    await expect(breakoutCollector.collect(context)).rejects.toThrow('Unexpected response shape');
    expect(context.records.filter((record) => record.kind === 'payout')).toEqual([]);
    expect(context.records.filter((record) => record.kind === 'account')).toHaveLength(2);
  });

  it('fails loudly when a list changes shape', async () => {
    const accounts = createFakeContext(routes({ [`${API}/users/prop/trading-accounts`]: { rows: [] } }));
    await expect(breakoutCollector.collect(accounts)).rejects.toThrow('Unexpected response shape');

    const fills = createFakeContext(routes({ [`${TRADE_API}/trades/history`]: { result: { rows: [] } } }));
    await expect(breakoutCollector.collect(fills)).rejects.toThrow('Unexpected response shape');
  });
});
