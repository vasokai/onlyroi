import { Notice, Progress, SaveBar, Tab, TabList, TabPanel, Tabs } from '@onlyroi/ui';
import type { Dataset, Gap } from '@onlyroi/core';
import { useMemo } from 'react';
import { COPY } from '../copy';
import { useSource } from '../data/source-context';
import { fillGap, toCorrection } from './fill-gaps';
import { GapCount } from './gap-count';
import { useGapDrafts } from './gap-drafts';
import { gapSections } from './gap-sections';
import { GapTab } from './gap-tab';

const text = COPY.gaps;

/** The body of the fill-in window: progress, one tab for each kind of thing that is missing, and the bar that saves. */
export function GapWork({ dataset, gaps }: { dataset: Dataset; gaps: readonly Gap[] }) {
  const source = useSource();
  const drafts = useGapDrafts();
  const sections = useMemo(() => gapSections(dataset, gaps), [dataset, gaps]);
  // Every draft with the row it belongs to; one whose challenge has gone since is left out.
  const pending = useMemo(
    () =>
      sections.flatMap((section) =>
        section.firms
          .flatMap((firm) => firm.groups)
          .flatMap((group) => group.rows)
          .flatMap((row) => {
            const typed = drafts.values[row.key];
            return typed === undefined ? [] : [{ field: section.field, challenge: row.challenge, typed }];
          }),
      ),
    [sections, drafts.values],
  );
  const blocked = pending.some((draft) => toCorrection(draft.field, draft.challenge, draft.typed) === null);
  const save = () => {
    for (const draft of pending) fillGap(source, draft.field, draft.challenge, draft.typed);
    drafts.clear();
  };
  const total = sections.reduce((sum, section) => sum + section.total, 0);
  const done = total - gaps.length;
  const first = sections[0];
  if (!first) return <Notice>{text.allDone}</Notice>;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-ink-muted">{done === total ? text.allDone : text.progress(done, total)}</p>
        <Progress label={text.progressLabel} done={done} total={total} className="h-1.5 bg-white/8" />
      </div>
      <Tabs defaultValue={first.field}>
        <TabList aria-label={text.tabsLabel}>
          {sections.map((section) => (
            <Tab key={section.field} value={section.field} badge={<GapCount open={section.open} />}>
              {text.fields[section.field].tab}
            </Tab>
          ))}
        </TabList>
        {sections.map((section) => (
          <TabPanel key={section.field} value={section.field}>
            <GapTab section={section} />
          </TabPanel>
        ))}
      </Tabs>
      {pending.length > 0 ? (
        <SaveBar
          label={COPY.unsaved.label}
          message={blocked ? COPY.unsaved.fixFirst : COPY.unsaved.count(pending.length)}
          blocked={blocked}
          cancelLabel={COPY.unsaved.cancel}
          saveLabel={COPY.unsaved.save}
          onCancel={drafts.clear}
          onSave={save}
        />
      ) : null}
    </div>
  );
}
