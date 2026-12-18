import { findFirmMeta } from '@onlyroi/importers/firms';
import { Button, Notice } from '@onlyroi/ui';
import type { SyncOutcome } from '@onlyroi/store';
import { resyncFirm } from '../../firms/resync-firm';
import { POPUP_COPY } from '../../popup/copy';
import { outcomeTone } from '../../popup/sync/outcome-tone';
import { StoppedNotice } from '../../popup/sync/stopped-notice';
import { SyncRefusedDialog } from '../../popup/sync/sync-refused-dialog';
import { useEndedRuns } from '../../popup/sync/use-ended-runs';

const text = POPUP_COPY.ended;

// A firm that wants a login says so itself: its tab is brought to the front.
const SAID_BY_THE_TAB: SyncOutcome = 'needs-login';

const messageFor = (outcome: SyncOutcome, firm: string) =>
  outcome === 'importer-broken' ? text.broken(firm) : text.failed(firm);

/** What the panel said beside a firm's page, said on the dashboard: a sync that stopped, fell short or was refused. */
export function SyncNotices() {
  const [ended, forget] = useEndedRuns();
  return (
    <>
      <SyncRefusedDialog />
      <StoppedNotice />
      {ended
        .filter(({ outcome }) => outcome !== SAID_BY_THE_TAB)
        .map(({ firm, outcome }) => (
          <Notice key={firm} tone={outcomeTone(outcome)}>
            <span className="flex flex-wrap items-center justify-between gap-3">
              <span>{messageFor(outcome, findFirmMeta(firm)?.name ?? firm)}</span>
              <span className="flex gap-2">
                {outcome === 'importer-broken' ? null : (
                  <Button size="sm" variant="secondary" onClick={() => void resyncFirm(firm)}>
                    {text.sync}
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => forget(firm)}>
                  {text.dismiss}
                </Button>
              </span>
            </span>
          </Notice>
        ))}
    </>
  );
}
