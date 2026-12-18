import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NO_SESSION_STATUS } from '../messaging/bridge-protocol';
import { awaitSession, NoSessionError } from './await-session';

const request = { type: 'get', url: 'https://api.example/a' } as const;

describe('awaitSession', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('waits for the page to reveal its session, then passes the answer on', async () => {
    const statuses = [NO_SESSION_STATUS, NO_SESSION_STATUS, 200];
    const transport = awaitSession(async () => ({ status: statuses.shift() ?? 200, body: 'ok' }));
    const answer = transport(request);
    await vi.runAllTimersAsync();
    await expect(answer).resolves.toEqual({ status: 200, body: 'ok' });
  });

  it('gives up when the session never appears', async () => {
    const transport = awaitSession(async () => ({ status: NO_SESSION_STATUS, body: null }));
    const answer = expect(transport(request)).rejects.toBeInstanceOf(NoSessionError);
    await vi.runAllTimersAsync();
    await answer;
  });
});
