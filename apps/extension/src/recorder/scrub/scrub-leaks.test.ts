import { describe, expect, it } from 'vitest';
import type { Exchange, RawRecording, StorageNote } from '../types';
import { scrubRecording } from './scrub-recording';

const exchange = (url: string, body: unknown, requestBody: unknown = null): Exchange => ({
  kind: 'http',
  method: 'POST',
  url,
  requestHeaders: [],
  authScheme: null,
  requestBody: requestBody === null ? null : JSON.stringify(requestBody),
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify(body),
  messages: [],
});

const fileOf = (exchanges: Exchange[], storage: StorageNote[] = []) => {
  const raw: RawRecording = { exchanges, storage };
  return JSON.stringify(scrubRecording(raw).recording);
};

const API = 'https://api.firm.example';

describe('what must never reach the file', () => {
  it('an account number or an email used as the name of a field', () => {
    const file = fileOf([
      exchange(`${API}/accounts`, {
        accounts: { '512345': { status: 'ACTIVE' } },
        users: { 'jane.trader@mail.example': { tier: 'GOLD' } },
      }),
    ]);
    expect(file).not.toContain('512345');
    expect(file).not.toContain('jane.trader');
    expect(file).toContain('ACTIVE');
  });

  it('a login that happens to be as long as a timestamp, or shorter than most ids', () => {
    const file = fileOf([
      exchange(`${API}/accounts/512345/trades`, [{ login: 1520004321 }, { login: 512345, opened_at: 1782900000 }]),
    ]);
    expect(file).not.toContain('1520004321');
    expect(file).not.toContain('512345');
    expect(file).toContain('1782900000');
  });

  it('a figure that is long, kept because its field says it is one', () => {
    const file = fileOf([
      exchange(`${API}/accounts`, [{ account_size: 2500000, balance: 2512340, payoutAmount: 125000 }]),
    ]);
    for (const figure of ['2500000', '2512340', '125000']) expect(file).toContain(figure);
  });

  it('a person held under a plain name, with where they live', () => {
    const file = fileOf([
      exchange(`${API}/me`, {
        profile: { name: 'Jane Trader', country: 'Bulgaria', handle: 'jtrader', status: 'VERIFIED' },
      }),
      exchange(`${API}/plans`, [{ name: 'Two Step 50K' }, { name: 'phase_1' }, { name: 'Jane' }]),
    ]);
    for (const personal of ['Jane', 'Trader', 'Bulgaria', 'jtrader']) expect(file).not.toContain(personal);
    for (const needed of ['VERIFIED', 'Two Step 50K', 'phase_1']) expect(file).toContain(needed);
  });

  it('a birthday, and an address the request came from', () => {
    const file = fileOf([
      exchange(`${API}/me`, {
        email: 'x@y.example',
        userDob: '1990-05-01',
        last_login_ip: '82.15.204.7',
        clientIp: '82.15.204.8',
      }),
      exchange(`${API}/log`, [{ from: '82.15.204.9', seen: '02-98-765432 Jane' }]),
    ]);
    for (const personal of ['1990-05-01', '82.15.204.7', '82.15.204.8', '82.15.204.9', '765432']) {
      expect(file).not.toContain(personal);
    }
  });

  it('a password under a short field name, or typed into a request', () => {
    const file = fileOf([
      exchange(`${API}/accounts`, [{ login: 512345, pwd: 'Ab#12cd$', mt5_pwd: 'Qwerty12', investor: 'Read0nly' }]),
      exchange(
        `${API}/graphql`,
        { data: null },
        { query: 'mutation { login(user: "jt", password: "Hunter2!") { ok } }' },
      ),
    ]);
    for (const secret of ['Ab#12cd$', 'Qwerty12', 'Read0nly', 'Hunter2!', '"jt"']) expect(file).not.toContain(secret);
    expect(file).toContain('mutation { login(user:');
  });

  it('data sent as text inside data', () => {
    const file = fileOf([
      exchange(`${API}/me`, { meta: '{"plan":"two_step","billing":{"street":"12 Example Street","town":"London"}}' }),
    ]);
    expect(file).not.toContain('12 Example Street');
    expect(file).not.toContain('London');
    expect(file).toContain('two_step');
  });

  it('a name or an email in an address, as a part of it or as something asked for', () => {
    const file = fileOf([
      exchange(`${API}/me`, { email: 'jane.trader@mail.example', username: 'janetrader' }),
      exchange(`${API}/v1/users/jane.trader@mail.example/accounts?user=janetrader&apiKey=Secretpass&page=2`, []),
      exchange(`${API}/u/janetrader/trades`, []),
    ]);
    for (const personal of ['jane.trader', 'janetrader', 'Secretpass']) expect(file).not.toContain(personal);
    expect(file).toContain('page=2');
  });

  it('where a firm keeps its session, when that is named after the trader', () => {
    const file = fileOf(
      [exchange(`${API}/me`, { email: 'jane.trader@mail.example' })],
      [
        {
          area: 'local',
          key: 'CognitoIdentityServiceProvider.4f8a1c2d9e.jane.trader@mail.example.idToken',
          kind: 'token',
          length: 900,
          fields: [],
        },
        { area: 'local', key: 'accounts', kind: 'json', length: 120, fields: ['512345', 'theme'] },
      ],
    );
    expect(file).not.toContain('jane.trader');
    expect(file).not.toContain('512345');
    expect(file).toContain('"key":"accounts"');
    expect(file).toContain('theme');
  });
});
