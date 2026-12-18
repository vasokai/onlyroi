import { cn, InfoTip, WarningIcon } from '@onlyroi/ui';
import type { Metric } from './metric';

const TONES = { neutral: 'text-ink', gain: 'text-gain', loss: 'text-loss' } as const;

/** Name and figure, one to a row; a name with a tip explains itself on hover or tap. */
export function MetricRows({ metrics }: { metrics: readonly Metric[] }) {
  return (
    <dl className="flex flex-col">
      {metrics.map((metric) => (
        <div key={metric.label} className="flex items-baseline justify-between gap-4 border-t border-line py-2">
          <dt className="text-sm text-ink-medium">
            {metric.tip ? <InfoTip tip={metric.tip}>{metric.label}</InfoTip> : metric.label}
            {metric.warning ? (
              <InfoTip tip={metric.warning} className="ml-1.5 inline-flex translate-y-0.5 text-warn no-underline">
                <WarningIcon />
                <span className="sr-only">{metric.warning}</span>
              </InfoTip>
            ) : null}
          </dt>
          <dd className={cn('text-sm font-medium tabular-nums', TONES[metric.tone ?? 'neutral'])}>
            {metric.value}
            {metric.detail ? <span className="ml-1.5 font-normal text-ink-muted">{metric.detail}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
