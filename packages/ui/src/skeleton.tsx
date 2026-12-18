import { cn } from './cn';

const SHAPES = { block: 'rounded-md', panel: 'rounded-lg', round: 'rounded-full' } as const;

interface SkeletonProps {
  /** The corners of what it stands in for: a line or tile, a larger panel, or a circle or bar. */
  shape?: keyof typeof SHAPES;
  className?: string;
}

/** A block standing where something is about to appear. The caller gives it that thing's size. */
export function Skeleton({ shape = 'block', className }: SkeletonProps) {
  return <span aria-hidden="true" className={cn('block shimmer-bone', SHAPES[shape], className)} />;
}
