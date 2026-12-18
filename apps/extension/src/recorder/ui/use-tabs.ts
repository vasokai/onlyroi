import { useCallback, useEffect, useState } from 'react';
import { browser } from 'wxt/browser';

export interface OpenTab {
  id: number;
  title: string;
  url: string;
  host: string;
}

async function openTabs(): Promise<OpenTab[]> {
  const tabs = await browser.tabs.query({});
  return tabs.flatMap((tab) => {
    // Only a site over https can be a firm's dashboard; the browser's own pages and ours are left out.
    if (tab.id === undefined || !tab.url?.startsWith('https://')) return [];
    return [{ id: tab.id, title: tab.title ?? tab.url, url: tab.url, host: new URL(tab.url).hostname }];
  });
}

/** The sites open in the browser, read again when a tab opens, closes or moves on. */
export function useTabs() {
  const [tabs, setTabs] = useState<OpenTab[]>([]);
  const read = useCallback(() => void openTabs().then(setTabs), []);
  useEffect(() => {
    read();
    browser.tabs.onUpdated.addListener(read);
    browser.tabs.onRemoved.addListener(read);
    return () => {
      browser.tabs.onUpdated.removeListener(read);
      browser.tabs.onRemoved.removeListener(read);
    };
  }, [read]);
  return [tabs, read] as const;
}
