import {
  computeByFirm,
  computeFunnel,
  computeNetCurve,
  computeOverview,
  computeUnitEconomics,
  findGaps,
  type Dataset,
} from '@onlyroi/core';
import { useMemo, type ReactNode } from 'react';
import { ProfileCard } from '../../profile/profile-card';
import { returnScore } from '../../profile/score/return-score';
import { ReturnScoreMark } from '../../profile/score/return-score-mark';
import { multipleOf, type ScoreResult } from '../../profile/score/score-result';
import { MetricRows } from '../../shared/metric-rows';
import { FirmResults } from './firm-results';
import { NetCurveChart } from './net-curve-chart';
import { PassRateFigures } from './pass-rate-figures';
import { summaryMetrics } from './summary-metrics';
import { SummaryPanel } from './summary-panel';
import { UnitEconomics } from './unit-economics';

interface OverviewCardProps {
  dataset: Dataset;
  /** The last day the curve draws. */
  until: Date;
  /** The day rates per month are worked out to. */
  today: Date;
  /** Shown as a picture of a dashboard, not as the user's own: always framed, with nothing to edit. */
  display?: boolean;
  /** What can be done from the card once there are payouts to show for it, such as sharing them. */
  actions?: ReactNode;
}

/** The trader and their result in one card: who they are, the curve, and the figures that sum them up. */
export function OverviewCard({ dataset, until, today, display = false, actions }: OverviewCardProps) {
  const view = useMemo(
    () => ({
      overview: computeOverview(dataset),
      funnel: computeFunnel(dataset),
      economics: computeUnitEconomics(dataset, today),
      byFirm: computeByFirm(dataset),
      curve: computeNetCurve(dataset),
      openFees: findGaps(dataset).filter((gap) => gap.field === 'challenge.fee').length,
    }),
    [dataset, today],
  );
  const result: ScoreResult | null =
    view.overview.feesPaid > 0 ? { payouts: view.overview.payoutsReceived, fees: view.overview.feesPaid } : null;
  return (
    <NetCurveChart points={view.curve} firms={view.byFirm} until={until}>
      {(curve) => (
        <ProfileCard
          display={display}
          actions={display || view.overview.payoutsReceived <= 0 ? undefined : actions}
          finish={result ? returnScore(multipleOf(result)).tier.finish : null}
          score={
            result ? (
              <ReturnScoreMark
                result={result}
                className="flex-none [--score-size:44px] @card-sm/card:[--score-size:54px]"
              />
            ) : null
          }
          summary={
            <SummaryPanel
              views={{
                summary: (
                  <div className="flex flex-col gap-6">
                    <MetricRows metrics={summaryMetrics(view.overview, view.economics, view.openFees)} />
                    <PassRateFigures funnel={view.funnel} challenges={view.overview.challengeCount} />
                  </div>
                ),
                economics: <UnitEconomics economics={view.economics} />,
                firms: <FirmResults rows={view.byFirm} dataset={display ? undefined : dataset} />,
              }}
            />
          }
          figures={curve?.headline}
          chart={curve?.plot}
        />
      )}
    </NetCurveChart>
  );
}
