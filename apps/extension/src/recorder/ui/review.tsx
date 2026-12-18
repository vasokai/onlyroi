import { Button, Card, Notice } from '@onlyroi/ui';
import { useMemo, useState } from 'react';
import { RECORDER_COPY } from '../copy';
import { recordingFile, saveFile } from '../recording-file';
import { scrubRecording } from '../scrub/scrub-recording';
import type { RawRecording } from '../types';
import { KeptWords } from './kept-words';

interface ReviewProps {
  raw: RawRecording;
  onAgain(): void;
}

/** The file as it will be sent, for the trader to read, trim and save. */
export function Review({ raw, onAgain }: ReviewProps) {
  const text = RECORDER_COPY.review;
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [saved, setSaved] = useState(false);
  const { recording, kept } = useMemo(() => scrubRecording(raw, hidden), [raw, hidden]);
  const file = useMemo(() => recordingFile(recording, new Date()), [recording]);

  const toggle = (value: string) =>
    setHidden((current) => {
      const next = new Set(current);
      if (!next.delete(value)) next.add(value);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-[17px] font-semibold tracking-[-.02em] text-ink">{text.title}</h2>
        <p className="text-sm text-ink-muted">{text.lead}</p>
      </header>
      <Card boxed className="flex flex-col gap-3 p-5">
        <h3 className="text-sm font-medium text-ink">{text.keptTitle}</h3>
        <p className="text-sm text-ink-muted">{text.keptLead}</p>
        <KeptWords kept={kept} hidden={hidden} onToggle={toggle} />
      </Card>
      <Card boxed className="flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-medium text-ink">{file.name}</h3>
            <p className="text-xs text-ink-muted">{text.size(recording.exchanges.length, recording.sites.length)}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={onAgain}>
              {text.again}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                saveFile(file);
                setSaved(true);
              }}
            >
              {text.save}
            </Button>
          </div>
        </div>
        <pre
          aria-label={text.fileLabel}
          tabIndex={0}
          className="max-h-[28rem] overflow-auto rounded-md bg-white/3 p-3 text-xs leading-relaxed text-ink-medium"
        >
          {file.text}
        </pre>
      </Card>
      {saved ? <Notice>{text.saved}</Notice> : null}
    </div>
  );
}
