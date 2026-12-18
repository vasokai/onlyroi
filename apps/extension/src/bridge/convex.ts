import type { JsonObject } from '@onlyroi/importers';
import type { TransportResponse } from '@onlyroi/importers/runtime';
import { NO_SESSION_STATUS } from '../messaging/bridge-protocol';
import { readResponse } from './read-response';

// A query that ran and threw: asking again gets the same answer, so it must not read as a server fault.
const QUERY_ERROR_STATUS = 422;

let deployment: string | undefined;

function noteSocket(url: string) {
  try {
    const target = new URL(url);
    if (target.protocol === 'wss:') deployment = `https://${target.host}`;
  } catch {
    // Not an address the page could have connected to.
  }
}

/**
 * The session token is only ever sent to the address the page's own Convex connection uses.
 * Sockets opened before this ran are noticed the next time they send a frame.
 */
export function observeConvexSockets() {
  const Original = window.WebSocket;
  window.WebSocket = new Proxy(Original, {
    construct(target, args: ConstructorParameters<typeof WebSocket>) {
      noteSocket(String(args[0]));
      return new target(...args);
    },
  });
  const { send } = Original.prototype;
  Original.prototype.send = function observedSend(data) {
    if (!deployment) noteSocket(this.url);
    return send.call(this, data);
  };
}

async function fetchToken(tokenUrl: string): Promise<string | undefined> {
  const response = await fetch(tokenUrl, { credentials: 'include', headers: { Accept: 'application/json' } });
  if (!response.ok) return undefined;
  const body: unknown = await response.json().catch(() => null);
  const token = typeof body === 'object' && body !== null ? (body as { token?: unknown }).token : undefined;
  return typeof token === 'string' ? token : undefined;
}

export async function convexQuery(tokenUrl: string, path: string, args: JsonObject): Promise<TransportResponse> {
  if (!deployment) return { status: NO_SESSION_STATUS, body: null };
  const token = await fetchToken(tokenUrl);
  if (!token) return { status: 401, body: null };
  const response = await fetch(`${deployment}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ path, args, format: 'json' }),
  });
  const read = await readResponse(response);
  const body = read.body as { status?: unknown; value?: unknown } | null;
  if (response.ok && body?.status === 'success') return { status: 200, body: body.value };
  return { status: response.ok ? QUERY_ERROR_STATUS : response.status, body: null };
}
