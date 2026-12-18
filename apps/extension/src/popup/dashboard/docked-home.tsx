import { lazy, Suspense } from 'react';
import { PanelShowcase } from '../showcase/panel-showcase';
import type { SyncTarget } from '../sync/sync-target';

// The dashboard brings the charting library with it, so it is fetched apart from the panel's own code.
const PanelDashboard = lazy(() => import('./panel-dashboard'));

interface DockedHomeProps {
  /** The supported firm whose page the tab is on, if any. */
  firm: SyncTarget | null;
  onConnect(): void;
}

export function DockedHome({ firm, onConnect }: DockedHomeProps) {
  return (
    <Suspense fallback={null}>
      <PanelDashboard empty={<PanelShowcase firm={firm} onConnect={onConnect} />} />
    </Suspense>
  );
}
