import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import { refreshRegisteredAgent } from '../background/agent-scripts';
import { openPanelOnClick } from '../background/panel';
import { listenForMessages } from '../background/router';
import { openRecorderOnClick } from '../recorder/open-on-click';
import { reconcileRuns, watchTabs } from '../background/sync-service';

// Set only for the helper build that volunteers use to record a firm that is not supported yet.
const RECORDER = import.meta.env.WXT_RECORDER === 'true';

export default defineBackground(() => {
  listenForMessages();
  if (RECORDER) openRecorderOnClick();
  else openPanelOnClick();
  watchTabs();
  // The background starts again whenever it is needed, so this runs before a page shows anything stale.
  void reconcileRuns();
  browser.runtime.onInstalled.addListener(() => void refreshRegisteredAgent());
  browser.permissions.onRemoved.addListener(() => void refreshRegisteredAgent());
});
