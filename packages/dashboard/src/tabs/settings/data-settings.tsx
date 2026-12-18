import { Button, Card, Notice } from '@onlyroi/ui';
import { useRef, useState, type ChangeEvent } from 'react';
import { COPY } from '../../copy';
import type { BackupHost } from '../../data/types';
import { HowStorageWorks } from '../../storage/how-storage-works';
import { ExportAgents } from './export-agents';

const text = COPY.settings.data;
const FILE_TYPE = '.xlsx';

type Busy = 'exporting' | 'restoring' | null;

interface Said {
  message: string;
  tone: 'info' | 'error';
}

/** Where a trader takes their whole history out as one file, and puts one back. */
export function DataSettings({ backup }: { backup: BackupHost }) {
  const [busy, setBusy] = useState<Busy>(null);
  const [said, setSaid] = useState<Said | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  // Each task ends by saying how it went; a throw is the one outcome it cannot word itself.
  const run = async (kind: Exclude<Busy, null>, task: () => Promise<Said>) => {
    setBusy(kind);
    setSaid(null);
    try {
      setSaid(await task());
    } catch {
      setSaid({ message: text.failed, tone: 'error' });
    } finally {
      setBusy(null);
    }
  };

  const exportFile = () =>
    run('exporting', async () => {
      await backup.exportFile();
      return { message: text.exported, tone: 'info' };
    });

  const restoreFile = (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = event.target.files ?? [];
    // The same file can be chosen again only once the field has forgotten it.
    event.target.value = '';
    if (!file) return;
    void run('restoring', async () => {
      const result = await backup.restoreFile(file);
      return result.ok
        ? { message: text.restored(result.records, result.firms), tone: 'info' }
        : { message: text.notABackup, tone: 'error' };
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <Card boxed className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-sm font-medium text-ink">{text.whereTitle}</h3>
          <p className="text-sm text-ink-muted">{text.where}</p>
        </div>
        <HowStorageWorks size="sm" />
      </Card>
      <Card boxed className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <ExportAgents />
          <div className="flex min-w-48 flex-1 flex-col gap-1">
            <h3 className="text-sm font-medium text-ink">{text.exportTitle}</h3>
            <p className="text-sm text-ink-muted">{text.exportLead}</p>
          </div>
          <Button size="sm" disabled={busy !== null} onClick={() => void exportFile()}>
            {busy === 'exporting' ? text.exporting : text.export}
          </Button>
        </div>
        <p className="border-t border-white/8 pt-3 text-xs text-ink-dim">{text.never}</p>
      </Card>
      <Card boxed className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="text-sm font-medium text-ink">{text.restoreTitle}</h3>
          <p className="text-sm text-ink-muted">{text.restoreLead}</p>
        </div>
        <input
          ref={picker}
          type="file"
          accept={FILE_TYPE}
          className="sr-only"
          aria-label={text.restoreFieldLabel}
          tabIndex={-1}
          onChange={restoreFile}
        />
        <Button size="sm" variant="secondary" disabled={busy !== null} onClick={() => picker.current?.click()}>
          {busy === 'restoring' ? text.restoring : text.restore}
        </Button>
      </Card>
      {said ? <Notice tone={said.tone}>{said.message}</Notice> : null}
    </div>
  );
}
