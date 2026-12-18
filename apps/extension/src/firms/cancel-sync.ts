import { browser } from 'wxt/browser';
import type { PopupMessage } from '../messaging/protocol';

export async function cancelSync(firm: string) {
  const message: PopupMessage = { type: 'sync/cancel', firm };
  await browser.runtime.sendMessage(message);
}
