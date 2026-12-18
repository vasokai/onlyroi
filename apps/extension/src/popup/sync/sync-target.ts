import type { FirmMeta } from '@onlyroi/importers';

/** The firm on screen and the tab it is open in: what every face of the sync control is given. */
export interface SyncTarget {
  meta: FirmMeta;
  tabId: number;
}
