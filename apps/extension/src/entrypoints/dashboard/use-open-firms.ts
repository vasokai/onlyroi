import { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';
import { firmForUrl } from '../../firms/detect';
import type { SyncTarget } from '../../popup/sync/sync-target';

async function openFirms(): Promise<SyncTarget[]> {
  const targets = new Map<string, SyncTarget>();
  for (const tab of await browser.tabs.query({ currentWindow: true })) {
    const meta = firmForUrl(tab.url);
    if (meta && tab.id !== undefined && !targets.has(meta.slug)) targets.set(meta.slug, { meta, tabId: tab.id });
  }
  return [...targets.values()];
}

/** The supported firms open in tabs of this window, each with the tab to read it from. */
export function useOpenFirms(): SyncTarget[] {
  const [firms, setFirms] = useState<SyncTarget[]>([]);
  useEffect(() => {
    const read = () => void openFirms().then(setFirms);
    const onUpdated = (_tabId: number, change: { url?: string; status?: string }) => {
      if (change.url !== undefined || change.status === 'complete') read();
    };
    read();
    browser.tabs.onUpdated.addListener(onUpdated);
    browser.tabs.onRemoved.addListener(read);
    browser.tabs.onAttached.addListener(read);
    browser.tabs.onDetached.addListener(read);
    return () => {
      browser.tabs.onUpdated.removeListener(onUpdated);
      browser.tabs.onRemoved.removeListener(read);
      browser.tabs.onAttached.removeListener(read);
      browser.tabs.onDetached.removeListener(read);
    };
  }, []);
  return firms;
}
