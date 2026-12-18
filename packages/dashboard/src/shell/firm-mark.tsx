import { cn } from '@onlyroi/ui';
import type { FirmStatus } from '../data/types';

interface FirmMarkProps {
  firm: Pick<FirmStatus, 'name' | 'logoUrl'>;
  /** A circle, for where several firms sit in a row. */
  round?: boolean;
  /** At the size of a card's heading, not of a line of text. */
  large?: boolean;
}

/** A firm's logo at list size, or its initial where the host has no logo for it. */
export function FirmMark({ firm, round = false, large = false }: FirmMarkProps) {
  const shape = round ? 'rounded-full' : large ? 'rounded-lg' : 'rounded';
  const size = large ? 'size-10' : 'size-5';
  const pixels = large ? 40 : 20;
  if (firm.logoUrl) {
    return <img src={firm.logoUrl} alt="" width={pixels} height={pixels} className={cn('flex-none', size, shape)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid flex-none place-items-center bg-white/8 font-semibold text-accent',
        large ? 'text-base' : 'text-[10px]',
        size,
        shape,
      )}
    >
      {firm.name.slice(0, 1)}
    </span>
  );
}
