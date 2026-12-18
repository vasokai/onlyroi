import { cn } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { useScrollEdges } from '../../shared/use-scroll-edges';
import { FirmSplitRow } from './firm-split-row';
import type { FirmSplit } from './firm-splits';

// Five and a half rows: the cut row and the fade say there is more to scroll.
const LIST = 'flex max-h-[11.5rem] flex-col gap-0.5 overflow-y-auto scrollbar-none';
const FADES = {
  below: '[mask-image:linear-gradient(to_bottom,#000_70%,transparent)]',
  above: '[mask-image:linear-gradient(to_bottom,transparent,#000_30%)]',
  both: '[mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]',
} as const;

export function FirmSplitFigure({ splits }: { splits: readonly FirmSplit[] }) {
  const text = COPY.overview.curve.split;
  const { ref, above, below } = useScrollEdges<HTMLUListElement>(splits.length);
  const fade = above && below ? FADES.both : above ? FADES.above : below ? FADES.below : null;
  return (
    <figure className="@container flex h-full min-h-56 flex-col">
      <figcaption className="sr-only">{text.summary}</figcaption>
      <ul ref={ref} aria-label={text.title} className={cn(LIST, fade)}>
        {splits.map((split) => (
          <FirmSplitRow key={split.firm} split={split} />
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between gap-3 px-1 text-[11px] text-ink-muted">
        <span aria-hidden="true" className="flex gap-4">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-[2px] bg-ink-dim" />
            {text.fees}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-[2px] bg-gain" />
            {text.payouts}
          </span>
        </span>
        <span className="tabular-nums">{text.count(splits.length)}</span>
      </div>
    </figure>
  );
}
