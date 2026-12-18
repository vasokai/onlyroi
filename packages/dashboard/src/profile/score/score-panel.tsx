import { Dialog, Progress } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney } from '../../format/money';
import type { ReturnScore } from './return-score';
import { payoutsNeeded, type ScoreResult } from './score-result';
import { ScoreTierTile, type TierState } from './score-tier-tile';
import { SCORE_TIERS } from './score-tiers';

const text = COPY.profile.score;

interface ScorePanelProps {
  result: ScoreResult;
  score: ReturnScore;
  onClose(): void;
}

/** Every tier at once: the ones behind, the one held, and what each locked one still costs in payouts. */
export function ScorePanel({ result, score, onClose }: ScorePanelProps) {
  const { tier, next, tenths } = score;
  const stateOf = (from: number): TierState =>
    from === tier.from ? 'current' : from < tier.from ? 'reached' : 'locked';
  return (
    <Dialog
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={text.title}
      description={text.lead}
      closeLabel={text.close}
    >
      <div className="flex flex-col gap-5 pt-1">
        <section className="flex flex-col gap-2 rounded-xl bg-white/[0.03] p-4">
          <p className="text-sm text-ink">
            {next ? text.toNext(formatMoney(payoutsNeeded(result, next.from)), text.tiers[next.finish]) : text.atTop}
          </p>
          {next ? (
            <Progress
              label={text.progressLabel}
              done={tenths - tier.from}
              total={next.from - tier.from}
              className="h-1.5 bg-white/8"
            />
          ) : null}
        </section>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {SCORE_TIERS.map((each, index) => (
            <ScoreTierTile
              key={each.finish}
              tier={each}
              until={SCORE_TIERS[index + 1]?.from ?? null}
              state={stateOf(each.from)}
              needed={payoutsNeeded(result, each.from)}
            />
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
