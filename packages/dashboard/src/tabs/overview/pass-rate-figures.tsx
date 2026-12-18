import type { Funnel } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import { useId } from 'react';
import { COPY } from '../../copy';
import { formatCount, formatPercent } from '../../format/number';
import { BlockBar, type BlockPart } from '../../shared/block-bar';

const PASSED = 'bg-gain';
const RUNNING = 'inset-ring inset-ring-white/30';
const FAILED = 'bg-white/15';

interface PassRateFiguresProps {
  funnel: Funnel;
  challenges: number;
}

interface Figure {
  key: string;
  label: string;
  rate: number | null;
  parts: BlockPart[];
  caption: string;
}

export function PassRateFigures({ funnel, challenges }: PassRateFiguresProps) {
  const text = COPY.overview.funnelWidget;
  const id = useId();
  const phases = funnel.phases.filter((stage) => stage.phase !== 'funded');
  if (phases.length === 0) return null;
  const figures: Figure[] = [
    ...phases.map((stage) => {
      const finished = stage.passed + stage.failed;
      return {
        key: stage.phase,
        label: COPY.phases[stage.phase],
        rate: stage.passRate,
        parts: [
          { amount: stage.passed, className: PASSED },
          { amount: stage.active, className: RUNNING },
          { amount: stage.failed, className: FAILED },
        ],
        caption: finished > 0 ? text.ofCount(formatCount(stage.passed), formatCount(finished)) : text.noneFinished,
      };
    }),
    {
      key: 'funded',
      label: text.toFunded,
      rate: funnel.toFundedRate,
      parts: [
        { amount: funnel.fundedCount, className: PASSED },
        { amount: Math.max(0, challenges - funnel.fundedCount), className: FAILED },
      ],
      caption: text.ofCount(formatCount(funnel.fundedCount), formatCount(challenges)),
    },
  ];
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="pb-3 text-sm font-medium text-ink">
        {text.title}
      </h3>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-x-5 gap-y-4">
        {figures.map((figure) => (
          <div key={figure.key} className="min-w-0">
            <dt className="text-[11px] font-medium tracking-[.08em] text-ink-muted uppercase">{figure.label}</dt>
            <dd>
              <span
                className={cn(
                  'block text-xl font-semibold tabular-nums',
                  figure.rate === null ? 'text-ink' : 'text-gain',
                )}
              >
                {formatPercent(figure.rate)}
              </span>
              <BlockBar parts={figure.parts} className="mt-2" />
              <span className="mt-1.5 block truncate text-xs text-ink-muted">{figure.caption}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
