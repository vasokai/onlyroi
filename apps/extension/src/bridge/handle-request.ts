import type { TransportResponse } from '@onlyroi/importers/runtime';
import { NO_SESSION_STATUS, type BridgeRequest } from '../messaging/bridge-protocol';
import { convexQuery } from './convex';
import { readResponse } from './read-response';
import { requestInit } from './request-init';

// What Next.js itself sends when it navigates: the page's data without its HTML.
async function readFlight(url: string, init: RequestInit): Promise<TransportResponse> {
  const headers = { ...(init.headers as Record<string, string>), Accept: 'text/x-component', rsc: '1' };
  const response = await fetch(url, { ...init, headers });
  return { status: response.status, body: await response.text() };
}

export async function handleRequest({ session, request }: BridgeRequest): Promise<TransportResponse> {
  try {
    if (request.type === 'convex-query') {
      if (session.kind !== 'convex') return { status: 400, body: null };
      return await convexQuery(session.tokenUrl, request.path, request.args);
    }
    if (new URL(request.url).protocol !== 'https:') return { status: 400, body: null };
    const init = requestInit(session);
    if (!init) return { status: NO_SESSION_STATUS, body: null };
    if (request.type === 'get') return await readResponse(await fetch(request.url, init));
    if (request.type === 'get-flight') return await readFlight(request.url, init);
    // The same filtered list request the firm's own page sends.
    return await readResponse(
      await fetch(request.url, {
        ...init,
        method: 'POST',
        headers: { ...(init.headers as Record<string, string>), 'Content-Type': 'application/json' },
        body: JSON.stringify(request.filter),
      }),
    );
  } catch {
    // A request the browser refused outright (blocked, offline, CORS) has no status.
    return { status: 0, body: null };
  }
}
