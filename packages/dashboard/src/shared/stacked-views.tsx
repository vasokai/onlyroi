import { cn } from '@onlyroi/ui';
import type { ReactNode } from 'react';

export interface StackedView<K extends string> {
  key: K;
  label: string;
  content: ReactNode;
}

interface StackedViewsProps<K extends string> {
  active: K;
  views: readonly StackedView<K>[];
}

/** Every view shares one cell, so the space keeps the tallest one's height and switching never jumps. */
export function StackedViews<K extends string>({ active, views }: StackedViewsProps<K>) {
  return (
    <div className="grid">
      {views.map((view) => (
        <div
          key={view.key}
          role={view.key === active ? 'tabpanel' : undefined}
          aria-label={view.key === active ? view.label : undefined}
          inert={view.key !== active}
          className={cn('col-start-1 row-start-1 min-w-0', view.key !== active && 'invisible')}
        >
          {view.content}
        </div>
      ))}
    </div>
  );
}
