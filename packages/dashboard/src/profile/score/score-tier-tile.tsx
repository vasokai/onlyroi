import { CheckMark, cn, LockIcon } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { formatMoney } from '../../format/money';
import { ScoreGlyphs } from './score-glyphs';
import type { ScoreTier } from './score-tiers';

const text = COPY.profile.score;

export type TierState = 'reached' | 'current' | 'locked';

interface ScoreTierTileProps {
  tier: ScoreTier;
  /** The edge of the tier above, or null for the top one. */
  until: number | null;
  state: TierState;
  /** Payouts still needed to unlock it; only read when locked. */
  needed: number;
}

export function ScoreTierTile({ tier, until, state, needed }: ScoreTierTileProps) {
  const name = text.tiers[tier.finish];
  return (
    <li
      aria-current={state === 'current' ? 'true' : undefined}
      className={cn(
        'relative flex flex-col items-center gap-1.5 rounded-xl bg-white/[0.03] px-2 pt-5 pb-3.5 text-center',
        state === 'current' && 'bg-accent-soft inset-ring inset-ring-accent/50',
      )}
    >
      <span className="absolute top-2 right-2 text-ink-muted">
        {state === 'locked' ? (
          <LockIcon />
        ) : state === 'reached' ? (
          <CheckMark className="size-3.5 text-accent" />
        ) : null}
      </span>
      <ScoreGlyphs finish={tier.finish} tenths={tier.from} className="[--score-size:40px]" />
      <span className={cn('text-sm font-semibold', state === 'locked' ? 'text-ink-muted' : 'text-ink')}>{name}</span>
      <span className="text-xs text-ink-muted tabular-nums">{text.range(tier.from, until)}</span>
      <span className="sr-only">{text.state[state]}</span>
      {state === 'locked' ? (
        <span className="text-xs font-medium text-ink-medium tabular-nums">{text.needMore(formatMoney(needed))}</span>
      ) : state === 'current' ? (
        <span className="text-xs font-medium text-accent">{text.state.current}</span>
      ) : null}
    </li>
  );
}
