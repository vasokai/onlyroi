import { Button, Dialog, PencilIcon, TooltipProvider, WarningIcon } from '@onlyroi/ui';
import { EMPTY_DATASET, findGaps, GAP_FIELDS } from '@onlyroi/core';
import { useMemo, useState } from 'react';
import { COPY } from '../copy';
import { SourceProvider } from '../data/source-context';
import type { DashboardSource } from '../data/types';
import { useDashboardData } from '../data/use-dashboard-data';
import { FirmNamesProvider } from '../shared/firm-names';
import { GapDraftsProvider } from './gap-drafts';
import { GapWork } from './gap-work';

const text = COPY.gaps;

/**
 * Says that some records are waiting on the user, and opens the window where they are filled in.
 * It shows for as long as anything is missing, so closing that window loses nothing.
 */
export function GapNotice({ source }: { source: DashboardSource }) {
  const state = useDashboardData(source);
  const [open, setOpen] = useState(false);
  const data = state.status === 'ready' ? state.data : null;
  const dataset = data?.dataset ?? EMPTY_DATASET;
  const gaps = useMemo(() => findGaps(dataset), [dataset]);
  // What the user has filled in before stays reachable, so a wrong figure can be put right.
  const filled = dataset.challenges.some((challenge) =>
    GAP_FIELDS.some((field) => challenge.corrected?.includes(field)),
  );
  if (!data || (gaps.length === 0 && !filled && !open)) return null;
  return (
    <GapDraftsProvider>
      {gaps.length > 0 ? (
        <button
          type="button"
          aria-label={text.noticeLabel(gaps.length)}
          onClick={() => setOpen(true)}
          className="inline-flex h-8 flex-none cursor-pointer items-center gap-1.5 rounded-md bg-warn-soft px-2.5 text-xs font-medium text-warn transition-[filter] duration-200 hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warn"
        >
          <WarningIcon />
          <span className="tabular-nums">{gaps.length}</span>
          <span className="hidden sm:inline">{text.notice}</span>
        </button>
      ) : filled ? (
        <Button
          size="sm"
          variant="secondary"
          aria-label={text.review}
          onClick={() => setOpen(true)}
          className="flex-none gap-1.5 px-2.5 text-ink-medium hover:text-ink"
        >
          <PencilIcon />
          <span className="hidden sm:inline">{text.review}</span>
        </Button>
      ) : null}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={text.title}
        description={text.description}
        closeLabel={text.close}
      >
        <SourceProvider source={source}>
          <FirmNamesProvider firms={data.firms}>
            <TooltipProvider>
              <GapWork dataset={dataset} gaps={gaps} />
            </TooltipProvider>
          </FirmNamesProvider>
        </SourceProvider>
      </Dialog>
    </GapDraftsProvider>
  );
}
