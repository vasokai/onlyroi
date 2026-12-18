import { Segmented } from '@onlyroi/ui';
import { useState, type ReactNode } from 'react';
import { COPY } from '../../copy';
import { StackedViews } from '../../shared/stacked-views';

export const SUMMARY_VIEWS = ['summary', 'economics', 'firms'] as const;
export type SummaryView = (typeof SUMMARY_VIEWS)[number];

interface SummaryPanelProps {
  views: Record<SummaryView, ReactNode>;
}

/** The figures beside the profile, one set at a time under a row of tabs. */
export function SummaryPanel({ views }: SummaryPanelProps) {
  const text = COPY.overview.views;
  const [view, setView] = useState<SummaryView>('summary');
  return (
    <section className="flex flex-col gap-4 p-5 @max-card-sm/card:px-0">
      <Segmented<SummaryView>
        label={text.label}
        value={view}
        options={SUMMARY_VIEWS.map((value) => ({ value, label: text.names[value] }))}
        onChange={setView}
        className="self-start"
      />
      <StackedViews
        active={view}
        views={SUMMARY_VIEWS.map((key) => ({ key, label: text.names[key], content: views[key] }))}
      />
    </section>
  );
}
