import { ConfirmDialog } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { cancelSync } from '../../firms/cancel-sync';
import { POPUP_COPY } from '../copy';

interface SyncRunningDialogProps {
  slug: string;
  name: string;
  /** The sync control, which opens this while the firm is being read instead of starting a second sync. */
  trigger?: ReactNode;
  /** For a control that cannot hold the dialog itself, such as one inside a tooltip that closes. */
  open?: boolean;
  onOpenChange?(open: boolean): void;
}

export function SyncRunningDialog({ slug, name, trigger, open, onOpenChange }: SyncRunningDialogProps) {
  const text = POPUP_COPY.running.inProgress;
  return (
    <ConfirmDialog
      trigger={trigger}
      open={open}
      onOpenChange={onOpenChange}
      title={text.title(name)}
      confirmLabel={text.cancel}
      cancelLabel={text.keep}
      onConfirm={() => void cancelSync(slug)}
    >
      <p>{text.body}</p>
    </ConfirmDialog>
  );
}
