import { findFirmMeta } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import { startSync } from './sync-service';
import { whenTabLoaded } from './tabs';

/** Where a sync was asked for: a tab opened for it goes into that window, beside the tab that asked. */
export interface Asker {
  windowId?: number;
  index?: number;
}

const beside = ({ windowId, index }: Asker) => ({ windowId, index: index === undefined ? undefined : index + 1 });

/** Updates a firm from wherever it is open; if it is open nowhere, in a tab of its own behind the current one. */
export async function refreshFirm(firm: string, asker: Asker = {}): Promise<void> {
  const meta = findFirmMeta(firm);
  if (!meta) return;
  const [open] = await browser.tabs.query({ url: [...meta.matches] });
  if (open?.id !== undefined) return startSync(firm, open.id);
  const tab = await browser.tabs.create({ url: meta.dashboardUrl, active: false, ...beside(asker) });
  if (tab.id === undefined) return;
  await whenTabLoaded(tab.id);
  await startSync(firm, tab.id, { ownsTab: true });
}

/**
 * A firm chosen to connect is read where the user can watch, since a first sync is the one most likely to need
 * a login: in the window they chose it from, in the firm's tab there or in a new one beside the dashboard.
 */
export async function connectFirm(firm: string, asker: Asker = {}): Promise<void> {
  const meta = findFirmMeta(firm);
  if (!meta) return;
  // A copy of the firm open in some other window is left alone: the user is not looking at that one.
  const [open] = await browser.tabs.query({ url: [...meta.matches], windowId: asker.windowId });
  if (open?.id !== undefined) {
    await browser.tabs.update(open.id, { active: true });
    return startSync(firm, open.id, { returns: true });
  }
  const tab = await browser.tabs.create({ url: meta.dashboardUrl, active: true, ...beside(asker) });
  if (tab.id === undefined) return;
  await whenTabLoaded(tab.id);
  await startSync(firm, tab.id, { ownsTab: true, returns: true });
}
