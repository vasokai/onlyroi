import type { GapField } from '@onlyroi/core';
import { COPY } from '../copy';
import { toCorrection } from './fill-gaps';
import { GapBulk } from './gap-bulk';
import { useGapDrafts } from './gap-drafts';
import { GapRowView } from './gap-row';
import type { GapGroup } from './gap-sections';
import { GAP_SPECS } from './gap-specs';

const text = COPY.gaps;

/** One product: a single value can be given to every challenge of it, or each can be filled on its own. */
export function GapGroupView({ field, group }: { field: GapField; group: GapGroup }) {
  const drafts = useGapDrafts();
  const copy = text.fields[field];
  const spec = GAP_SPECS[field];
  // The value goes into every challenge of the product, saved before or not; a row can still be changed after it.
  const apply = (typed: string) => {
    if (group.rows.some((row) => toCorrection(field, row.challenge, typed) === null)) return false;
    // A settled row that already holds this value has nothing to save.
    const same = group.rows.filter((row) => !row.gap && spec.text(row.challenge) === typed);
    for (const row of same) drafts.remove(row.key);
    drafts.set(
      group.rows.filter((row) => !same.includes(row)).map((row) => row.key),
      typed,
    );
    return true;
  };
  return (
    <section aria-label={group.label} className="rounded-xl bg-white/[0.03] px-3 pt-3 pb-1">
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pb-3">
        <h4 className="text-sm font-medium text-ink">
          {group.label}
          <span className="ml-2 font-normal text-ink-muted">{text.challenges(group.rows.length)}</span>
        </h4>
        {group.rows.length > 1 ? (
          <GapBulk
            label={copy.bulk(group.label)}
            placeholder={copy.placeholder}
            prefix={copy.prefix}
            inputMode={spec.inputMode}
            count={group.rows.length}
            onApply={apply}
          />
        ) : null}
      </header>
      <div
        aria-hidden="true"
        className="grid grid-cols-[minmax(0,1fr)_7rem_5.5rem] gap-3 pb-1.5 text-[11px] text-ink-dim"
      >
        <span>{text.columns.challenge}</span>
        <span className="text-right">{copy.column}</span>
      </div>
      <ul>
        {group.rows.map((row) => (
          <GapRowView key={row.key} field={field} row={row} />
        ))}
      </ul>
    </section>
  );
}
