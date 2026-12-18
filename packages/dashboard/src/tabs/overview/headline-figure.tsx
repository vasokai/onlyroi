import { cn } from '@onlyroi/ui';
import { FlowMoney } from '../../shared/flow-money';
import { toneOf } from '../../shared/tone';

const TONES = { gain: 'text-gain', loss: 'text-loss', neutral: 'text-ink' } as const;
// Sized by the row's width, so all three figures stay on one line however long the amounts get.
const HEADLINE = 'text-[clamp(1.25rem,6.5cqi,1.875rem)]';
const SIZES = {
  headline: `${HEADLINE} font-semibold tracking-[-.03em]`,
  aside: 'text-[clamp(0.875rem,4cqi,1.125rem)] font-medium',
} as const;

interface HeadlineFigureProps {
  label: string;
  value: number;
  size: keyof typeof SIZES;
  /** Shows a plus on a gain and takes the colour of the result. */
  signed?: boolean;
  /** How many characters the longest value it will show has, so its neighbours never move. */
  chars: number;
  /** True while the figure follows the pointer along the curve. */
  following: boolean;
  className?: string;
}

export function HeadlineFigure({
  label,
  value,
  size,
  signed = false,
  chars,
  following,
  className,
}: HeadlineFigureProps) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-medium tracking-[.08em] text-ink-muted uppercase">{label}</dt>
      {/* An invisible character at the headline's size puts every figure on the headline's baseline. */}
      <dd className={cn(HEADLINE, String.raw`leading-[1.2] whitespace-nowrap before:content-['\200b']`)}>
        {/* The width depends on the user's own numbers, which no fixed class can know. */}
        <span
          style={{ minWidth: `${chars}ch` }}
          className={cn('inline-block tabular-nums', SIZES[size], signed ? TONES[toneOf(value)] : 'text-ink')}
        >
          <FlowMoney signed={signed} value={value} quick={following} />
        </span>
      </dd>
    </div>
  );
}
