import { Notice } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';
import { outcomeTone, staysOnScreen } from './outcome-tone';
import type { SyncTarget } from './sync-target';
import { useFirmSync } from './use-firm-sync';

/** Says why the last sync of the firm on screen fell short, since a button has no room to. */
export function SyncNotice({ meta, tabId }: SyncTarget) {
  const sync = useFirmSync(meta, tabId);
  if (!sync.problem || !staysOnScreen(sync.problem)) return null;
  return <Notice tone={outcomeTone(sync.problem)}>{POPUP_COPY.outcomes[sync.problem]}</Notice>;
}
