import type { FirmSummary } from '@onlyroi/core';
import { Button, Card } from '@onlyroi/ui';
import { COPY } from '../../../copy';
import { useSource } from '../../../data/source-context';
import type { FirmStatus } from '../../../data/types';
import { formatLocalMinute } from '../../../format/date';
import { formatCount } from '../../../format/number';
import { SignedMoney } from '../../../shared/signed-money';
import { FirmMark } from '../../../shell/firm-mark';
import { firmCounts } from './firm-counts';
import { SyncBadge } from './sync-badge';
import { SyncButton } from './sync-button';
import { UnlinkButton } from './unlink-button';

interface ConnectedFirmProps {
  firm: FirmStatus;
  summary: FirmSummary | undefined;
}

export function ConnectedFirm({ firm, summary }: ConnectedFirmProps) {
  const text = COPY.settings.firms;
  const source = useSource();
  const counts = firmCounts(summary);
  return (
    <li>
      <Card boxed className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <FirmMark firm={firm} />
          <h4 className="text-sm font-semibold text-ink">{firm.name}</h4>
          <SyncBadge state={firm.syncState} syncing={firm.syncing} />
          <div className="ml-auto flex flex-wrap gap-2">
            <SyncButton firm={firm} />
            <Button size="sm" variant="secondary" onClick={() => source.openFirm(firm.slug)}>
              {text.open}
            </Button>
            <UnlinkButton firm={firm} counts={counts} />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
          <Figure label={text.challenges} value={formatCount(counts.challenges)} />
          <Figure label={text.accounts} value={formatCount(counts.accounts)} />
          <Figure label={text.trades} value={formatCount(counts.trades)} />
          <div>
            <dt className="text-xs text-ink-muted">{text.net}</dt>
            <dd className="text-sm font-semibold">
              <SignedMoney value={summary?.overview.net ?? 0} />
            </dd>
          </div>
        </dl>
        <p className="border-t border-line pt-3 text-xs text-ink-muted">
          {text.lastSynced}: {formatLocalMinute(firm.lastSyncedAt)}
        </p>
      </Card>
    </li>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="text-sm font-semibold text-ink tabular-nums">{value}</dd>
    </div>
  );
}
