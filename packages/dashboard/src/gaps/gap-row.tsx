import { Badge, Button, CheckMark } from '@onlyroi/ui';
import type { GapField } from '@onlyroi/core';
import { COPY } from '../copy';
import { formatDay } from '../format/date';
import { toCorrection } from './fill-gaps';
import { useGapDrafts } from './gap-drafts';
import { GapInput } from './gap-input';
import type { GapRow } from './gap-sections';
import { GAP_SPECS } from './gap-specs';

const text = COPY.gaps;

interface StatusProps {
  row: GapRow;
  unsaved: boolean;
  onConfirm(): void;
}

function Status({ row, unsaved, onConfirm }: StatusProps) {
  if (unsaved) return <span className="text-xs text-accent">{text.unsaved}</span>;
  if (!row.gap) {
    return (
      <span role="img" aria-label={text.settled} className="grid size-8 place-items-center text-gain">
        <CheckMark />
      </span>
    );
  }
  if (row.gap.kind === 'estimate') {
    return (
      <Button size="sm" variant="secondary" onClick={onConfirm}>
        {text.confirm}
      </Button>
    );
  }
  return <span className="text-xs text-warn">{text.missing}</span>;
}

export function GapRowView({ field, row }: { field: GapField; row: GapRow }) {
  const drafts = useGapDrafts();
  const spec = GAP_SPECS[field];
  const copy = text.fields[field];
  const { challenge } = row;
  const stored = spec.text(challenge);
  const draft = drafts.values[row.key];
  const invalid = draft !== undefined && toCorrection(field, challenge, draft) === null;
  // Typing a field back to what is stored, or emptying it, leaves nothing to save.
  const onChange = (typed: string) =>
    typed === stored || typed.trim() === '' ? drafts.remove(row.key) : drafts.set([row.key], typed);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_7rem_5.5rem] items-start gap-3 border-t border-line py-2">
      <div className="min-w-0">
        <p className="truncate text-sm text-ink">{formatDay(challenge.purchasedAt)}</p>
        <p className="flex items-center gap-2 text-xs text-ink-dim">
          <span className="truncate">{challenge.externalId}</span>
          {row.gap?.kind === 'estimate' ? <Badge>{copy.estimate}</Badge> : null}
        </p>
      </div>
      <GapInput
        label={copy.input(challenge.externalId)}
        value={draft ?? stored}
        placeholder={copy.placeholder}
        prefix={copy.prefix}
        inputMode={spec.inputMode}
        invalidText={invalid ? copy.invalid : null}
        onChange={onChange}
      />
      <div className="flex min-h-9 items-center justify-end">
        {/* Confirming takes the figure shown as the user's own, which is a change to save like any other. */}
        <Status row={row} unsaved={draft !== undefined} onConfirm={() => drafts.set([row.key], stored)} />
      </div>
    </li>
  );
}
