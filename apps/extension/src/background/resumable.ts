import { browser } from 'wxt/browser';

const KEY = 'resumable-firms';

async function read(): Promise<string[]> {
  const stored = await browser.storage.local.get(KEY);
  return (stored[KEY] as string[] | undefined) ?? [];
}

/**
 * Firms whose last sync was stopped by the firm itself part-way. What it had read is kept aside, unseen, so the
 * next sync does not ask the firm for all of it again. Every other kind of ending throws that away.
 */
export const resumable = {
  has: async (firm: string) => (await read()).includes(firm),
  list: read,
  async set(firm: string, keep: boolean) {
    const firms = (await read()).filter((known) => known !== firm);
    await browser.storage.local.set({ [KEY]: keep ? [...firms, firm] : firms });
  },
  clear: () => browser.storage.local.remove(KEY),
};
