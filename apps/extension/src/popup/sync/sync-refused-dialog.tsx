import { findFirmMeta } from '@onlyroi/importers/firms';
import { NoticeDialog } from '@onlyroi/ui';
import { POPUP_COPY } from '../copy';
import { FirmLogo } from '../home/firm-logo';
import { openDashboard } from '../open-dashboard';
import { useRefusedRun } from './use-refused-run';

const FIRM_SETTINGS = '#/settings/firms';

/** Stops the user when a sync was refused, since a strip above the page is too easy to miss for "nothing was saved". */
export function SyncRefusedDialog() {
  const [refused, dismiss] = useRefusedRun();
  if (!refused) return null;
  const text = POPUP_COPY.refused;
  const name = findFirmMeta(refused.firm)?.name ?? refused.firm;
  const { title, body, action } = text[refused.refusal];
  return (
    <NoticeDialog
      open
      onOpenChange={(open) => (open ? undefined : dismiss())}
      header={
        <p className="flex items-center gap-3">
          <span className="flex flex-none *:size-9">
            <FirmLogo slug={refused.firm} name={name} />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-ink">{name}</span>
            <span className="text-xs text-warn">{text.status}</span>
          </span>
        </p>
      }
      title={title}
      closeLabel={text.close}
      actionLabel={action}
      onAction={() => openDashboard(FIRM_SETTINGS)}
    >
      <p>{body(name)}</p>
    </NoticeDialog>
  );
}
