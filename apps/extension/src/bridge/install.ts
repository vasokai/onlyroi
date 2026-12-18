import { BRIDGE_RESPONSE, BRIDGE_VERSION, isBridgeRequest, type BridgeResponse } from '../messaging/bridge-protocol';
import { observeConvexSockets } from './convex';
import { handleRequest } from './handle-request';
import { observeRequestHeaders } from './header-observer';

declare global {
  interface Window {
    __tradingRoiBridge?: number;
  }
}

/** Runs in the firm's own page, so every read carries exactly the session the user already has there. */
export function installBridge() {
  if (window.__tradingRoiBridge === BRIDGE_VERSION) return;
  window.__tradingRoiBridge = BRIDGE_VERSION;
  observeRequestHeaders();
  observeConvexSockets();
  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin || !isBridgeRequest(event.data)) return;
    const { id } = event.data;
    void handleRequest(event.data).then((response) => {
      const reply: BridgeResponse = { kind: BRIDGE_RESPONSE, id, response };
      window.postMessage(reply, window.location.origin);
    });
  });
}
