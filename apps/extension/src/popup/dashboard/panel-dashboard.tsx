import { DashboardView } from '@onlyroi/dashboard';
import type { ReactNode } from 'react';
import { dashboardSource } from '../../data/dashboard-source';

export default function PanelDashboard({ empty }: { empty: ReactNode }) {
  return (
    <main>
      <DashboardView source={dashboardSource} hostMenu empty={empty} />
    </main>
  );
}
