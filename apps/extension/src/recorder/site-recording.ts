import { browser } from 'wxt/browser';

const PAGE = 'recorder-page';
const RELAY = 'recorder-relay';
const IDS = [PAGE, RELAY];

const patternOf = (url: string) => `${new URL(url).origin}/*`;

async function register(matches: string[]) {
  const known = await browser.scripting.getRegisteredContentScripts({ ids: IDS });
  if (known.length) await browser.scripting.unregisterContentScripts({ ids: known.map((script) => script.id) });
  if (matches.length === 0) return;
  await browser.scripting.registerContentScripts([
    // In the page's own world, where its requests can be seen, and before the page makes any.
    { id: PAGE, js: ['/recorder-page.js'], matches, runAt: 'document_start', world: 'MAIN' },
    { id: RELAY, js: ['/content-scripts/recorder-relay.js'], matches, runAt: 'document_start' },
  ]);
}

/**
 * Starts recording a tab's site. Called from the click, since a browser asks to read a new site only then.
 * The tab is loaded again so that what it asks for first is recorded too.
 */
export async function recordSite(tabId: number, url: string, already: readonly string[]): Promise<string | null> {
  const pattern = patternOf(url);
  const allowed = await browser.permissions.request({ origins: [pattern] }).catch(() => false);
  if (!allowed) return null;
  await register([...new Set([...already, pattern])]);
  await browser.tabs.reload(tabId);
  return pattern;
}

/**
 * Stops recording everywhere and gives back the leave to read each site. A tab keeps its listener until it is
 * next loaded, with nobody left to hear it.
 */
export async function stopRecording(patterns: readonly string[]) {
  await register([]);
  // A site the extension reads anyway is not given back, and the browser says no.
  await browser.permissions.remove({ origins: [...patterns] }).catch(() => false);
}
