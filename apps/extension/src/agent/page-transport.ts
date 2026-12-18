import type { SessionStrategy } from '@onlyroi/importers';
import type { Transport, TransportResponse } from '@onlyroi/importers/runtime';
import { BRIDGE_REQUEST, isBridgeResponse, type BridgeRequest } from '../messaging/bridge-protocol';

const TIMEOUT_MS = 30_000;

/** Asks the bridge in the page to perform each read; the session never enters the extension. */
export function createPageTransport(session: SessionStrategy): Transport {
  const pending = new Map<string, (response: TransportResponse) => void>();

  window.addEventListener('message', (event) => {
    if (event.source !== window || !isBridgeResponse(event.data)) return;
    pending.get(event.data.id)?.(event.data.response);
    pending.delete(event.data.id);
  });

  return (request) =>
    new Promise((resolve) => {
      const id = crypto.randomUUID();
      const timer = setTimeout(() => {
        pending.delete(id);
        resolve({ status: 0, body: null });
      }, TIMEOUT_MS);
      pending.set(id, (response) => {
        clearTimeout(timer);
        resolve(response);
      });
      const message: BridgeRequest = { kind: BRIDGE_REQUEST, id, session, request };
      window.postMessage(message, window.location.origin);
    });
}
