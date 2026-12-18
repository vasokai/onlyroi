import { computeMonthly, computeMonthlyFirmPayouts, type Dataset } from '@onlyroi/core';
import { useMemo } from 'react';
import { MonthlyCalendar } from './monthly-calendar';
import { OverviewCard } from './overview-card';
import { ShareResults } from './share-results';

interface OverviewTabProps {
  dataset: Dataset;
  /** The end of the date filter as `2026-06-30`, or empty when the page runs to today. */
  until: string;
}

export function OverviewTab({ dataset, until }: OverviewTabProps) {
  const today = useMemo(() => new Date(), []);
  const lastDay = useMemo(() => (until ? new Date(`${until}T00:00:00Z`) : today), [until, today]);
  const monthly = useMemo(
    () => ({ rows: computeMonthly(dataset), payers: computeMonthlyFirmPayouts(dataset) }),
    [dataset],
  );
  return (
    <div className="flex flex-col gap-4">
      <OverviewCard dataset={dataset} until={lastDay} today={today} actions={<ShareResults dataset={dataset} />} />
      {monthly.rows.length > 0 ? <MonthlyCalendar rows={monthly.rows} payers={monthly.payers} /> : null}
    </div>
  );
}
