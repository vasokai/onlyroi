import { browser } from 'wxt/browser';
import { showDashboard } from '../dashboard-tab/open-on-click';
import { togglePanelWindow } from './panel-window';

const IN_SAFARI = browser.runtime.getURL('').startsWith('safari-web-extension:');

/**
 * Where the browser has a side panel (Chrome), the icon opens it on any page and it stays open across tabs.
 * Firefox opens its sidebar. Safari gets a panel window of its own. A browser with none of these gets the
 * dashboard in a tab.
 */
export function openPanelOnClick() {
  // Typed as always present, but Safari has no side panel.
  const sidePanel = (browser as { sidePanel?: typeof browser.sidePanel }).sidePanel;
  if (sidePanel) {
    void sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    return;
  }
  const sidebar = (browser as { sidebarAction?: { toggle(): Promise<void> } }).sidebarAction;
  if (sidebar) {
    // Called straight from the click: Firefox refuses it anywhere later.
    browser.action.onClicked.addListener(() => void sidebar.toggle());
    return;
  }
  browser.action.onClicked.addListener((tab) => void (IN_SAFARI ? togglePanelWindow(tab) : showDashboard()));
}
