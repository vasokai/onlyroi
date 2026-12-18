import { afterEach, describe, expect, it, vi } from 'vitest';
import { storedToken } from './stored-token';

function withStorage(items: Record<string, string>) {
  vi.stubGlobal('window', { localStorage: { getItem: (key: string) => items[key] ?? null } });
}

describe('storedToken', () => {
  afterEach(() => void vi.unstubAllGlobals());

  it('reads a field that redux-persist stored as JSON inside JSON', () => {
    withStorage({ 'persist:auth': JSON.stringify({ token: JSON.stringify('abc.def.ghi'), user: '{}' }) });
    expect(storedToken('persist:auth', 'token')).toBe('abc.def.ghi');
  });

  it('reads a plain field too', () => {
    withStorage({ auth: JSON.stringify({ token: 'plain' }) });
    expect(storedToken('auth', 'token')).toBe('plain');
  });

  it('finds nothing when logged out or malformed', () => {
    withStorage({ 'persist:auth': JSON.stringify({ token: 'null' }), broken: '{' });
    expect(storedToken('persist:auth', 'token')).toBeUndefined();
    expect(storedToken('broken', 'token')).toBeUndefined();
    expect(storedToken('missing', 'token')).toBeUndefined();
  });
});
