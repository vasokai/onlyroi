import { browser } from 'wxt/browser';
import type { BackgroundMessage } from '../messaging/protocol';
import { refreshRegisteredAgent } from './agent-scripts';
import { connectFirm, refreshFirm, type Asker } from './refresh-firm';
import { cancelSync, dismissStop, handleAgentMessage, startSync } from './sync-service';

function isBackgroundMessage(message: unknown): message is BackgroundMessage {
  return typeof message === 'object' && message !== null && typeof (message as { type?: unknown }).type === 'string';
}

async function route(message: BackgroundMessage, asker: Asker): Promise<unknown> {
  switch (message.type) {
    case 'sync/start':
      await refreshRegisteredAgent();
      return startSync(message.firm, message.tabId);
    case 'sync/refresh':
      await refreshRegisteredAgent();
      return refreshFirm(message.firm, asker);
    case 'sync/connect':
      await refreshRegisteredAgent();
      return connectFirm(message.firm, asker);
    case 'sync/cancel':
      return cancelSync(message.firm);
    case 'sync/dismiss':
      return dismissStop(message.firm);
    default:
      return handleAgentMessage(message);
  }
}

export function listenForMessages() {
  browser.runtime.onMessage.addListener((message: unknown, sender, respond) => {
    if (!isBackgroundMessage(message)) return false;
    // Answering only when the work is done keeps the service worker alive until it is.
    void route(message, { windowId: sender.tab?.windowId, index: sender.tab?.index }).then(
      (result) => respond(result ?? { ok: true }),
      () => respond({ ok: false }),
    );
    return true;
  });
}
