import type { FirmMeta } from '@onlyroi/importers';
import { browser } from 'wxt/browser';
import { store } from '../data/store';
import { requestFirmAccess } from '../firms/permissions';
import type { PopupMessage } from '../messaging/protocol';

/** Runs inside the button click, so the browser's own "allow on this site" prompt can appear. */
export async function startSync(meta: FirmMeta, tabId: number) {
  await requestFirmAccess(meta);
  const connection = await store.getConnection(meta.slug);
  if (!connection.consentedAt) {
    await store.saveConnection({ ...connection, consentedAt: new Date().toISOString() });
  }
  const message: PopupMessage = { type: 'sync/start', firm: meta.slug, tabId };
  await browser.runtime.sendMessage(message);
}
