import { browser } from 'wxt/browser';

/** Opens the dashboard's own page, at `route` (a hash such as `#/settings/firms`) when one is given. */
export function openDashboard(route = '') {
  void browser.tabs.create({ url: browser.runtime.getURL('/dashboard.html') + route });
}
