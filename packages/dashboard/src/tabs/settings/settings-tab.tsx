import type { Dataset } from '@onlyroi/core';
import { CardBody, CardHeader, GlowFrame } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { useSource } from '../../data/source-context';
import type { FirmStatus } from '../../data/types';
import type { Route } from '../../state/route';
import { DataSettings } from './data-settings';
import { FirmsSettings } from './firms/firms-settings';
import { SettingsMenu } from './settings-menu';

interface SettingsTabProps {
  route: Route;
  dataset: Dataset;
  firms: readonly FirmStatus[];
}

export function SettingsTab({ route, dataset, firms }: SettingsTabProps) {
  const { backup } = useSource();
  return (
    <div className="@container/page">
      <GlowFrame seamless>
        <CardHeader title={COPY.settings.title} />
        <CardBody>
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
            <SettingsMenu route={route} />
            {route.section === 'firms' ? <FirmsSettings dataset={dataset} firms={firms} /> : null}
            {route.section === 'data' ? <DataSettings backup={backup} /> : null}
          </div>
        </CardBody>
      </GlowFrame>
    </div>
  );
}
