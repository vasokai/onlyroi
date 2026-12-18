import type { FirmMeta } from '@onlyroi/importers';
import { browser } from 'wxt/browser';

export const hasFirmAccess = (meta: FirmMeta) => browser.permissions.contains({ origins: [...meta.matches] });

// Granted at install, so this prompts only if the user has since restricted site access.
// Call it from a click: browsers show the prompt only during a user gesture.
export async function requestFirmAccess(meta: FirmMeta): Promise<boolean> {
  if (await hasFirmAccess(meta)) return true;
  try {
    return await browser.permissions.request({ origins: [...meta.matches] });
  } catch {
    return false;
  }
}
