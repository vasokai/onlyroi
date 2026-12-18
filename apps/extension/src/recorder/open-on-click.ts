import { browser } from 'wxt/browser';

const RECORDER_PAGE = '/recorder.html';

/** In the helper build the toolbar icon opens the recorder, in a tab of its own beside the firm's. */
export function openRecorderOnClick() {
  // Typed as always present, but only Chrome has a side panel; left on, it would take the click for itself.
  const sidePanel = (browser as { sidePanel?: typeof browser.sidePanel }).sidePanel;
  if (sidePanel) void sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
  browser.action.onClicked.addListener(() => void browser.tabs.create({ url: browser.runtime.getURL(RECORDER_PAGE) }));
}
