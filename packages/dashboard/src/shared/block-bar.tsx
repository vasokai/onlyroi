import { cn } from '@onlyroi/ui';
import { blockCells } from './block-cells';

// Matches grid-cols-10 below; each block is a tenth, whatever the count behind it.
const BLOCKS = 10;

export interface BlockPart {
  amount: number;
  className: string;
}

interface BlockBarProps {
  parts: readonly BlockPart[];
  className?: string;
}

/** A row of square blocks shared between its parts, so a thousand accounts take the same room as ten. */
export function BlockBar({ parts, className }: BlockBarProps) {
  const cells = blockCells(
    parts.map((part) => part.amount),
    BLOCKS,
  );
  const filled = parts.flatMap((part, index) => Array.from({ length: cells[index] ?? 0 }, () => part.className));
  return (
    <span aria-hidden="true" className={cn('grid h-2 grid-cols-10 gap-0.5', className)}>
      {Array.from({ length: BLOCKS }, (_, index) => (
        <span key={index} className={cn('rounded-[2px]', filled[index] ?? 'bg-white/6')} />
      ))}
    </span>
  );
}
