import { browser, type Browser } from 'wxt/browser';

const KEY = 'panelWindowId';
const PANEL_PAGE = '/sidepanel.html';
// Room for the docked layout's narrow form, the same the side panel opens at in Chrome.
const WIDTH_PX = 420;

async function openWindowId(): Promise<number | undefined> {
  const stored: unknown = (await browser.storage.session.get(KEY))[KEY];
  if (typeof stored !== 'number') return undefined;
  // The user may have closed it themselves since.
  const open = await browser.windows.get(stored).catch(() => undefined);
  return open?.id;
}

/**
 * Safari has no side panel, and a panel framed inside a page crashed the page there (seen 14 Dec 2026, on every
 * site tried). So the panel is a narrow window of its own, opened against the right edge of the browser window.
 * A second click closes it.
 */
export async function togglePanelWindow(from: Browser.tabs.Tab) {
  const open = await openWindowId();
  if (open !== undefined) {
    await browser.windows.remove(open);
    await browser.storage.session.remove(KEY);
    return;
  }
  const beside = await browser.windows.get(from.windowId).catch(() => undefined);
  const left =
    beside?.left !== undefined && beside.width !== undefined ? beside.left + beside.width - WIDTH_PX : undefined;
  const created = await browser.windows.create({
    url: browser.runtime.getURL(PANEL_PAGE),
    type: 'popup',
    width: WIDTH_PX,
    height: beside?.height,
    top: beside?.top,
    left,
  });
  if (created?.id !== undefined) await browser.storage.session.set({ [KEY]: created.id });
}
