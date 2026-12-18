import { CheckMark } from '@onlyroi/ui';
import { COPY } from '../copy';

/** How many are left, or a tick once there are none. */
export function GapCount({ open }: { open: number }) {
  if (open === 0) {
    return (
      <span role="img" aria-label={COPY.gaps.settled} className="text-gain">
        <CheckMark />
      </span>
    );
  }
  return (
    <span className="rounded-full bg-warn-soft px-1.5 py-px text-[11px] font-medium text-warn tabular-nums">
      {open}
    </span>
  );
}
