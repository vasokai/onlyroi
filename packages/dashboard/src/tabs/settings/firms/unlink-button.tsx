import { Button, ConfirmDialog } from '@onlyroi/ui';
import { COPY } from '../../../copy';
import { useSource } from '../../../data/source-context';
import type { FirmStatus } from '../../../data/types';
import { formatCount } from '../../../format/number';
import type { FirmCounts } from './firm-counts';

interface UnlinkButtonProps {
  firm: FirmStatus;
  counts: FirmCounts;
}

export function UnlinkButton({ firm, counts }: UnlinkButtonProps) {
  const text = COPY.settings.firms.unlink;
  const source = useSource();
  return (
    <ConfirmDialog
      trigger={
        <Button size="sm" variant="danger" aria-label={text.label(firm.name)}>
          {text.button}
        </Button>
      }
      title={text.title(firm.name)}
      confirmLabel={text.confirm}
      cancelLabel={text.cancel}
      onConfirm={() => void source.deleteFirm(firm.slug)}
    >
      <p>{text.lead(firm.name)}</p>
      <ul className="list-disc pl-5 text-ink">
        <li>{text.challenges(formatCount(counts.challenges))}</li>
        <li>{text.accounts(formatCount(counts.accounts))}</li>
        <li>{text.trades(formatCount(counts.trades))}</li>
        <li>{text.rest}</li>
      </ul>
      <p>{text.outcome}</p>
      <p className="text-ink-muted">{text.reassure(firm.name)}</p>
    </ConfirmDialog>
  );
}
