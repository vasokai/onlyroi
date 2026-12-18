import { cn } from './cn';

interface ProgressProps {
  label: string;
  done: number;
  total: number | null;
  className?: string;
}

export function Progress({ label, done, total, className }: ProgressProps) {
  const percent = total ? Math.min(100, Math.round((done / total) * 100)) : null;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total ?? undefined}
      aria-valuenow={total ? done : undefined}
      className={cn('h-2 overflow-hidden rounded-full bg-panel', className)}
    >
      <div
        className={percent === null ? 'h-full w-1/3 animate-pulse bg-accent' : 'h-full bg-accent transition-[width]'}
        style={percent === null ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}
