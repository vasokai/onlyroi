import { findFirmMeta } from '@onlyroi/importers/firms';
import { browser } from 'wxt/browser';
import type { PopupMessage } from '../messaging/protocol';
import { requestFirmAccess } from './permissions';

/** Runs inside the click that chose the firm, in case its site access has to be asked for. */
export async function connectFirm(slug: string) {
  const meta = findFirmMeta(slug);
  if (!meta) return;
  await requestFirmAccess(meta);
  const message: PopupMessage = { type: 'sync/connect', firm: slug };
  await browser.runtime.sendMessage(message);
}
