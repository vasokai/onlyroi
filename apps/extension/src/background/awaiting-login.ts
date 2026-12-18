import { browser } from 'wxt/browser';

const KEY = 'awaitingLogin';
// Long enough to log in with a code from an email; after that the user has moved on.
const PATIENCE_MS = 15 * 60_000;
// A login can pass through several pages, each one a try; a firm that never lets us in is left alone after these.
const MAX_TRIES = 6;

export interface Awaited {
  tabId: number;
  ownsTab: boolean;
  since: number;
  tries: number;
}

type Waiting = Record<string, Awaited>;

async function read(): Promise<Waiting> {
  return ((await browser.storage.session.get(KEY))[KEY] as Waiting | undefined) ?? {};
}

const write = (waiting: Waiting) => browser.storage.session.set({ [KEY]: waiting });

/** Firms whose tab was left in front for the user to log in, so the sync can pick up once they have. */
export const awaitingLogin = {
  /** Keeps the first moment of waiting, so trying again does not buy more time. */
  async wait(firm: string, tabId: number, ownsTab: boolean) {
    const waiting = await read();
    const known = waiting[firm];
    await write({
      ...waiting,
      [firm]: { tabId, ownsTab, since: known?.since ?? Date.now(), tries: (known?.tries ?? 0) + 1 },
    });
  },
  async done(firm: string) {
    const { [firm]: _gone, ...rest } = await read();
    await write(rest);
  },
  async closed(tabId: number) {
    const waiting = await read();
    await write(Object.fromEntries(Object.entries(waiting).filter(([, entry]) => entry.tabId !== tabId)));
  },
  /** The firms still worth trying in this tab. */
  async inTab(tabId: number): Promise<[string, Awaited][]> {
    return Object.entries(await read()).filter(
      ([, entry]) => entry.tabId === tabId && entry.tries < MAX_TRIES && Date.now() - entry.since < PATIENCE_MS,
    );
  },
};
