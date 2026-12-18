import { describe, expect, it } from 'vitest';
import type { Exchange, RawRecording } from '../types';
import { scrubRecording } from './scrub-recording';

const SECRETS = [
  'Jane',
  'Trader',
  'jane.trader@mail.example',
  'Pw-real-123',
  'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
  '0xAbCdEf0123456789aBcDeF0123456789abcdef01',
  '+44 20 7946 0958',
  '12 Example Street',
  '20000001',
  '57000042',
  'a1b2c3d4e5f6',
];

const get = (url: string, body: unknown, more: Partial<Exchange> = {}): Exchange => ({
  kind: 'http',
  method: 'GET',
  url,
  requestHeaders: ['accept', 'authorization'],
  authScheme: 'Bearer',
  requestBody: null,
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify(body),
  messages: [],
  ...more,
});

const account = (login: number, status: string) => ({
  login,
  status,
  phase: 'phase_1',
  program: 'Two Step 50K',
  account_size: 50000,
  balance: '50412.37',
  created_at: '2026-07-01T09:00:00.000Z',
  password: 'Pw-real-123',
  investorPassword: 'Pw-real-123',
  owner: { first_name: 'Jane', last_name: 'Trader', email: 'jane.trader@mail.example', tier: 'Gold Member' },
});

const RAW: RawRecording = {
  exchanges: [
    get('https://app.firm.example/api/me', {
      id: 'a1b2c3d4e5f6',
      fullName: 'Jane Trader',
      email: 'jane.trader@mail.example',
      phone: '+44 20 7946 0958',
      address: { street: '12 Example Street', city: 'London' },
      accessToken: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
    }),
    get('https://app.firm.example/api/accounts?page=1&limit=50', {
      data: [
        account(20000001, 'ACTIVE'),
        account(20000002, 'ACTIVE'),
        account(20000003, 'ACTIVE'),
        account(20000004, 'FAILED'),
      ],
    }),
    get('https://app.firm.example/api/accounts/20000001/trades', [
      {
        ticket: 57000042,
        login: 20000001,
        symbol: 'NAS100',
        side: 'buy',
        lots: 0.5,
        profit: '401.00',
        opened_at: 1_782_900_000,
      },
    ]),
    get('https://app.firm.example/api/payouts', [
      {
        reference: 'a1b2c3d4e5f6',
        login: 20000001,
        amount: 402.32,
        status: 'processed',
        note: 'Paid to Jane, thanks!',
      },
      {
        reference: 'ffff0000eeee',
        login: 20000001,
        amount: 90,
        status: 'rejected',
        wallet: '0xAbCdEf0123456789aBcDeF0123456789abcdef01',
      },
    ]),
    get('https://app.firm.example/dashboard', null, { contentType: 'text/html', body: '<html>Jane Trader</html>' }),
    {
      ...get('wss://live.firm.example/socket', null),
      kind: 'socket',
      body: null,
      messages: [
        { sent: false, text: JSON.stringify({ event: 'balance', login: 20000001, holderName: 'Jane Trader' }) },
      ],
    },
  ],
  storage: [{ area: 'local', key: 'auth', kind: 'json', length: 812, fields: ['token', 'user'] }],
};

describe('scrubRecording', () => {
  const { recording, kept } = scrubRecording(RAW);
  const file = JSON.stringify(recording);
  const at = <Body = unknown>(index: number) => {
    const exchange = recording.exchanges[index];
    if (!exchange) throw new Error(`nothing was recorded at ${index}`);
    return { url: exchange.url, body: exchange.body as Body };
  };

  it('leaves nothing that names the trader, signs in as them or pays them', () => {
    for (const secret of SECRETS) expect(file).not.toContain(secret);
  });

  it('keeps what an importer is written from: statuses, plan names, dates and amounts', () => {
    for (const needed of ['ACTIVE', 'FAILED', 'Two Step 50K', 'phase_1', 'NAS100', '50412.37', '402.32', 'processed']) {
      expect(file).toContain(needed);
    }
    expect(file).toContain('2026-07-01T09:00:00.000Z');
    expect(file).toContain('1782900000');
    expect(file).toContain('page=1&limit=50');
  });

  it('gives an id the same made-up twin everywhere, so a trade still points at its account', () => {
    const login = at<{ data: { login: number }[] }>(1).body.data[0]?.login;
    expect(login).not.toBe(20000001);
    expect(String(login)).toHaveLength(8);
    expect(at<{ login: number }[]>(2).body[0]?.login).toBe(login);
    expect(at<{ login: number }[]>(3).body[0]?.login).toBe(login);
    expect(at(2).url).toBe(`https://app.firm.example/api/accounts/${login}/trades`);
  });

  it('sends a few rows of each kind, not the whole list', () => {
    const rows = at<{ data: unknown[] }>(1).body.data;
    expect(rows).toHaveLength(4);
    expect(rows.at(-1)).toBe('[1 more like these]');
  });

  it('notes a page that is not data by its size alone', () => {
    expect(at(4).body).toBe('[not data: 24 characters]');
  });

  it('lists the words left readable, and hides one the trader picks without moving the made-up ids', () => {
    expect(kept.map((entry) => entry.value)).toContain('Two Step 50K');
    expect(kept.map((entry) => entry.value)).not.toContain('Gold Member');
    const again = scrubRecording(RAW, new Set(['Two Step 50K']));
    expect(JSON.stringify(again.recording)).not.toContain('Two Step 50K');
    expect(JSON.stringify(again.recording)).toBe(file.replaceAll('"Two Step 50K"', '"[hidden]"'));
  });

  it('says which sites were read and how the session is kept, without its value', () => {
    expect(recording.sites).toEqual(['https://app.firm.example', 'wss://live.firm.example']);
    expect(recording.storage).toEqual(RAW.storage);
    expect(recording.exchanges[0]?.authScheme).toBe('Bearer');
  });
});
