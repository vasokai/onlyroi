import { POPUP_COPY } from '../copy';

const WHEN = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** "Tradeify detected · Last synced 7 Dec 2026, 18:07", for the hint on a sync control. */
export function syncHint(firmName: string, lastSyncedAt: string | null): string {
  const text = POPUP_COPY.ready;
  const when = lastSyncedAt ? text.lastSynced(WHEN.format(new Date(lastSyncedAt))) : text.neverSynced;
  return `${text.detected(firmName)} · ${when}`;
}
