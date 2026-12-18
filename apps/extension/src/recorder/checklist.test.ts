import { describe, expect, it } from 'vitest';
import { checklistOf } from './checklist';
import type { Exchange } from './types';

const asked = (url: string, more: Partial<Exchange> = {}): Exchange => ({
  kind: 'http',
  method: 'GET',
  url,
  requestHeaders: [],
  authScheme: null,
  requestBody: null,
  status: 200,
  contentType: 'application/json',
  body: '[]',
  messages: [],
  ...more,
});

describe('checklistOf', () => {
  it('counts what the page loaded by what each request is about', () => {
    const list = checklistOf([
      asked('https://firm.example/api/accounts'),
      asked('https://firm.example/api/accounts/1/trades?page=1'),
      asked('https://firm.example/api/accounts/1/trades?page=2'),
      asked('https://firm.example/api/trading_accounts/1/trading_history'),
      asked('https://firm.example/api/payouts'),
      asked('https://firm.example/graphql', { method: 'POST', requestBody: '{"query":"query { invoices { id } }"}' }),
      asked('https://firm.example/api/withdrawals', { status: 401 }),
    ]);
    expect(list).toEqual({ requests: 6, accounts: 4, purchases: 1, trades: 3, payouts: 1, secondPage: true });
  });

  it('sees no second page while every list was asked for once', () => {
    expect(checklistOf([asked('https://firm.example/api/accounts')]).secondPage).toBe(false);
  });
});
