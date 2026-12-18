import { findFirmMeta } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import type { PopupMessage } from '../messaging/protocol';
import { requestFirmAccess } from './permissions';

/** Runs inside the icon's click, in case the firm's site access was taken away since the last sync. */
export async function resyncFirm(slug: string) {
  const meta = findFirmMeta(slug);
  if (!meta) return;
  await requestFirmAccess(meta);
  const message: PopupMessage = { type: 'sync/refresh', firm: slug };
  await browser.runtime.sendMessage(message);
}
