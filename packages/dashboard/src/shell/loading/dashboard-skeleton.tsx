import { Skeleton } from '@onlyroi/ui';
import { COPY } from '../../copy';
import type { TabId } from '../../state/route';
import { ListSkeleton } from './list-skeleton';
import { OverviewSkeleton } from './overview-skeleton';
import { SettingsSkeleton } from './settings-skeleton';

function PageSkeleton({ tab }: { tab: TabId }) {
  if (tab === 'overview') return <OverviewSkeleton />;
  return tab === 'settings' ? <SettingsSkeleton /> : <ListSkeleton />;
}

interface DashboardSkeletonProps {
  tab: TabId;
  /** Whether the page will carry the firm and date filters above it. */
  filtered: boolean;
}

/** The page being opened, drawn in outline while its data is read. Said once to a screen reader, as one status. */
export function DashboardSkeleton({ tab, filtered }: DashboardSkeletonProps) {
  return (
    <div role="status" aria-label={COPY.loading} className="flex flex-col gap-5">
      {filtered ? (
        <div className="flex gap-2">
          <Skeleton shape="panel" className="h-10 w-40" />
          <Skeleton shape="panel" className="h-10 w-28" />
        </div>
      ) : null}
      <PageSkeleton tab={tab} />
    </div>
  );
}
