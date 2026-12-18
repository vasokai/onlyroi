import { browser } from 'wxt/browser';
import { FOCUS_DASHBOARD } from './message';

const DASHBOARD_PAGE = '/dashboard.html';

/** Brings the open dashboard forward, or opens one. */
export async function showDashboard() {
  // An open dashboard answers and comes forward itself; with none open the message has no one to reach and throws.
  const shown: unknown = await browser.runtime.sendMessage({ kind: FOCUS_DASHBOARD }).catch(() => false);
  if (shown !== true) await browser.tabs.create({ url: browser.runtime.getURL(DASHBOARD_PAGE) });
}
