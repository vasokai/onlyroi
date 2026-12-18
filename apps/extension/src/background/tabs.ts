import { browser } from 'wxt/browser';

const LOAD_TIMEOUT_MS = 30_000;

export function whenTabLoaded(tabId: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      browser.tabs.onUpdated.removeListener(listener);
      reject(new Error('The tab did not finish loading'));
    }, LOAD_TIMEOUT_MS);
    function listener(updatedId: number, change: { status?: string }) {
      if (updatedId !== tabId || change.status !== 'complete') return;
      clearTimeout(timer);
      browser.tabs.onUpdated.removeListener(listener);
      resolve();
    }
    browser.tabs.onUpdated.addListener(listener);
  });
}
