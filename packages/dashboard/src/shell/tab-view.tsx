import { filterDataset } from '@onlyroi/core';
import { EmptyState } from '@onlyroi/ui';
import { useMemo, type ReactNode } from 'react';
import { COPY } from '../copy';
import type { DashboardData } from '../data/types';
import { toDatasetFilter } from '../state/filter';
import { nothingSynced } from '../shared/nothing-synced';
import type { Route } from '../state/route';
import { ChallengesTab } from '../tabs/challenges/challenges-tab';
import { OverviewTab } from '../tabs/overview/overview-tab';
import { PayoutsTab } from '../tabs/payouts/payouts-tab';
import { SettingsTab } from '../tabs/settings/settings-tab';
import { TradesTab } from '../tabs/trades/trades-tab';

interface TabViewProps {
  route: Route;
  data: DashboardData;
  /** What the host shows before anything is synced, in place of the plain notice. */
  empty?: ReactNode;
}

export function TabView({ route, data, empty }: TabViewProps) {
  const dataset = useMemo(() => filterDataset(data.dataset, toDatasetFilter(route)), [data.dataset, route]);

  if (route.tab === 'settings') return <SettingsTab route={route} dataset={data.dataset} firms={data.firms} />;
  if (nothingSynced(data.dataset)) {
    return empty ?? <EmptyState title={COPY.empty.title} description={COPY.empty.description} />;
  }
  if (nothingSynced(dataset)) {
    return <EmptyState title={COPY.empty.filteredTitle} description={COPY.empty.filteredDescription} />;
  }
  switch (route.tab) {
    case 'overview':
      return <OverviewTab dataset={dataset} until={route.to} />;
    case 'challenges':
      return <ChallengesTab dataset={dataset} />;
    case 'payouts':
      return <PayoutsTab dataset={dataset} />;
    case 'trades':
      return <TradesTab dataset={dataset} />;
  }
}
