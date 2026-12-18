import { GapNotice } from '@onlyroi/dashboard';
import { dashboardSource } from '../../data/dashboard-source';

export default function PanelGapNotice() {
  return <GapNotice source={dashboardSource} />;
}
