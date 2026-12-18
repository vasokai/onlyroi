import { computeByFirm, type Dataset } from '@onlyroi/core';
import { Card } from '@onlyroi/ui';
import { useMemo } from 'react';
import { COPY } from '../../../copy';
import type { FirmStatus } from '../../../data/types';
import { ConnectMenu } from './connect-menu';
import { ConnectedFirm } from './connected-firm';
import { firmLists } from './firm-lists';

interface FirmsSettingsProps {
  dataset: Dataset;
  firms: readonly FirmStatus[];
}

const HEADING = 'text-xs font-medium tracking-[.08em] text-ink-muted uppercase';

export function FirmsSettings({ dataset, firms }: FirmsSettingsProps) {
  const text = COPY.settings.firms;
  const summaries = useMemo(() => new Map(computeByFirm(dataset).map((row) => [row.firm, row])), [dataset]);
  const { connected, available } = firmLists(firms);
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="settings-connected" className="flex flex-col gap-3">
        <h3 id="settings-connected" className={HEADING}>
          {text.connected(connected.length)}
        </h3>
        {connected.length === 0 ? (
          <Card boxed className="p-4 text-sm text-ink-muted">
            {text.noneConnected}
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {connected.map((firm) => (
              <ConnectedFirm key={firm.slug} firm={firm} summary={summaries.get(firm.slug)} />
            ))}
          </ul>
        )}
      </section>
      {available.length > 0 ? (
        <section aria-labelledby="settings-available">
          <Card boxed className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
            <div className="min-w-0">
              <h3 id="settings-available" className="text-sm font-semibold text-ink">
                {text.connectTitle}
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">{text.howToSync}</p>
            </div>
            <ConnectMenu firms={available} />
          </Card>
        </section>
      ) : null}
    </div>
  );
}
