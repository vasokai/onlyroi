import { DashboardApp } from '@onlyroi/dashboard';
import { dashboardSource } from '../../data/dashboard-source';
import { POPUP_COPY } from '../../popup/copy';
import { Showcase } from '../../popup/showcase/showcase';
import { ConnectPage } from './connect-page';
import { OpenFirmSyncs } from './open-firm-syncs';
import { SyncNotices } from './sync-notices';

export function DashboardGate() {
  return (
    <DashboardApp
      source={dashboardSource}
      empty={<Showcase body={POPUP_COPY.home.showcase.fullPage} />}
      connect={(onBack) => <ConnectPage onBack={onBack} />}
      syncStatus={<OpenFirmSyncs />}
      notices={<SyncNotices />}
    />
  );
}
