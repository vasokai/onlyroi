import type { FirmMeta } from '@onlyroi/importers';
import { FIRM_METAS } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import { hasFirmAccess } from '../firms/permissions';

const SCRIPT_ID = 'firm-agent';
const AGENT_FILE = '/content-scripts/firm-agent.js';

/** Keeps the agent registered for exactly the firms the user has granted, so it is ready as the page loads. */
export async function refreshRegisteredAgent() {
  const granted: FirmMeta[] = [];
  for (const meta of FIRM_METAS) if (await hasFirmAccess(meta)) granted.push(meta);
  const matches = granted.flatMap((meta) => meta.matches);
  const existing = await browser.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] });
  if (existing.length) await browser.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  if (matches.length === 0) return;
  await browser.scripting.registerContentScripts([
    { id: SCRIPT_ID, js: [AGENT_FILE], matches, runAt: 'document_start', persistAcrossSessions: true },
  ]);
}

export async function injectAgent(tabId: number) {
  await browser.scripting.executeScript({ target: { tabId }, files: [AGENT_FILE] });
}
