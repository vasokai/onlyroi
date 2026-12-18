import { browser } from 'wxt/browser';
import { isFocusRequest } from './message';

async function comeForward() {
  const tab = await browser.tabs.getCurrent();
  if (tab?.id === undefined) return;
  await browser.tabs.update(tab.id, { active: true });
  await browser.windows.update(tab.windowId, { focused: true });
}

/** Run by the dashboard page: when the toolbar icon is clicked again, this tab shows itself instead of a second one opening. */
export function comeForwardWhenAsked() {
  browser.runtime.onMessage.addListener((message: unknown, _sender, respond) => {
    if (!isFocusRequest(message)) return;
    void comeForward();
    respond(true);
  });
}
