import type { FirmSummary } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { COPY } from '../../copy';
import { formatSignedMoney } from '../../format/money';
import { formatCount, formatPercent } from '../../format/number';
import { BlockBar } from '../../shared/block-bar';
import { useFirm, useFirmName } from '../../shared/firm-names';
import { FirmMark } from '../../shell/firm-mark';
import { moneyTone } from '../../shared/money-tone';

const LABEL = 'text-[11px] font-medium tracking-[.08em] text-ink-muted uppercase';
const VALUE = 'block text-base font-semibold tabular-nums';

interface FirmFiguresProps {
  summary: FirmSummary;
  /** What can be done with this firm's results, at the end of its name. */
  action?: ReactNode;
}

export function FirmFigures({ summary, action }: FirmFiguresProps) {
  const text = COPY.overview.firms;
  const firm = useFirm(summary.firm);
  const name = useFirmName()(summary.firm);
  const { overview, funnel } = summary;
  return (
    <li className="flex flex-col gap-2.5 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-2">
        {firm ? <FirmMark firm={firm} /> : null}
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{name}</span>
        {action}
      </div>
      <dl className="grid grid-cols-3 gap-x-4">
        <div className="min-w-0">
          <dt className={LABEL}>{text.net}</dt>
          <dd className={cn(VALUE, 'truncate', moneyTone(overview.net))}>{formatSignedMoney(overview.net)}</dd>
        </div>
        <div className="min-w-0">
          <dt className={LABEL}>{text.roi}</dt>
          <dd className={cn(VALUE, 'text-ink')}>{formatPercent(overview.roi)}</dd>
        </div>
        <div className="min-w-0">
          <dt className={LABEL}>{text.toFunded}</dt>
          <dd>
            <span className={cn(VALUE, 'text-ink')}>
              {COPY.overview.funnelWidget.ofCount(
                formatCount(funnel.fundedCount),
                formatCount(overview.challengeCount),
              )}
            </span>
            <BlockBar
              className="mt-1.5"
              parts={[
                { amount: funnel.fundedCount, className: 'bg-gain' },
                { amount: Math.max(0, overview.challengeCount - funnel.fundedCount), className: 'bg-white/15' },
              ]}
            />
          </dd>
        </div>
      </dl>
    </li>
  );
}
