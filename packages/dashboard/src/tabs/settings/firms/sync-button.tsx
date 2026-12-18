import { Button, ConfirmDialog, RefreshIcon } from '@onlyroi/ui';
import { COPY } from '../../../copy';
import { useSource } from '../../../data/source-context';
import type { FirmStatus } from '../../../data/types';

/** Reads the firm again. While that runs it turns, and pressing it offers to cancel the sync instead. */
export function SyncButton({ firm }: { firm: FirmStatus }) {
  const text = COPY.settings.firms;
  const source = useSource();
  if (!firm.syncing) {
    return (
      <Button
        size="sm"
        variant="secondary"
        aria-label={text.syncFor(firm.name)}
        onClick={() => void source.syncFirm(firm.slug)}
      >
        <RefreshIcon />
        {text.sync}
      </Button>
    );
  }
  return (
    <ConfirmDialog
      title={text.running.title(firm.name)}
      confirmLabel={text.running.cancel}
      cancelLabel={text.running.keep}
      onConfirm={() => void source.cancelSync(firm.slug)}
      trigger={
        <Button size="sm" variant="secondary" aria-label={text.syncingFor(firm.name)}>
          <RefreshIcon spinning />
          {text.syncing}
        </Button>
      }
    >
      <p>{text.running.body}</p>
    </ConfirmDialog>
  );
}
