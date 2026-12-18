import { FirmRequestError, SessionExpiredError, UnexpectedResponseError } from '@onlyroi/importers';
import { describe, expect, it } from 'vitest';
import { NoSessionError } from './await-session';
import { outcomeOf } from './outcome';

describe('outcomeOf', () => {
  it('tells a missing login, a changed firm and an ordinary failure apart', () => {
    expect(outcomeOf(new SessionExpiredError())).toBe('needs-login');
    expect(outcomeOf(new NoSessionError())).toBe('no-session');
    expect(outcomeOf(new UnexpectedResponseError('accounts'))).toBe('importer-broken');
    expect(outcomeOf(new FirmRequestError('https://api.example/x', 404))).toBe('importer-broken');
    expect(outcomeOf(new FirmRequestError('https://api.example/x', 500))).toBe('failed');
    expect(outcomeOf(new Error('anything'))).toBe('failed');
  });
});
