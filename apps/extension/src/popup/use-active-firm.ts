import type { FirmMeta } from '@onlyroi/importers';
import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { firmForUrl } from '../firms/detect';

export type ActiveFirm =
  { status: 'loading' } | { status: 'none' } | { status: 'found'; meta: FirmMeta; tabId: number };

// The browser window the user was last in, when the panel is a window of its own.
let browserWindow: number | undefined;

/**
 * A side panel looks at its window's active tab. A panel in a window of its own (Safari) looks past itself, at
 * the browser window the user was last in.
 */
async function currentTab() {
  const own = await browser.tabs.getCurrent();
  if (!own) {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    return tab;
  }
  const others = (await browser.tabs.query({ active: true })).filter((tab) => tab.windowId !== own.windowId);
  return others.find((tab) => tab.windowId === browserWindow) ?? others[0];
}

// The side panel outlives the tab it was opened on, so it follows the user from tab to tab.
function onTabChanged(listener: () => void): () => void {
  const onUpdated = (_tabId: number, change: { url?: string; status?: string }) => {
    if (change.url !== undefined || change.status === 'complete') listener();
  };
  // Focus moving to another browser window changes which tab is the user's; the panel's own window does not count.
  const onFocus = (windowId: number) => {
    void browser.tabs.getCurrent().then((own) => {
      if (windowId === browser.windows.WINDOW_ID_NONE || windowId === own?.windowId) return;
      browserWindow = windowId;
      listener();
    });
  };
  browser.tabs.onActivated.addListener(listener);
  browser.tabs.onUpdated.addListener(onUpdated);
  browser.windows.onFocusChanged.addListener(onFocus);
  return () => {
    browser.tabs.onActivated.removeListener(listener);
    browser.tabs.onUpdated.removeListener(onUpdated);
    browser.windows.onFocusChanged.removeListener(onFocus);
  };
}

export function useActiveFirm(): ActiveFirm {
  const [active, setActive] = useState<ActiveFirm>({ status: 'loading' });
  useEffect(() => {
    const read = () =>
      void currentTab().then((tab) => {
        const meta = firmForUrl(tab?.url);
        setActive(meta && tab?.id !== undefined ? { status: 'found', meta, tabId: tab.id } : { status: 'none' });
      });
    read();
    return onTabChanged(read);
  }, []);
  return active;
}
