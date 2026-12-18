import { cn } from '../cn';

const TURNS = { down: '', up: 'rotate-180', left: 'rotate-90', right: '-rotate-90' } as const;

export function ChevronIcon({ direction = 'down', className }: { direction?: keyof typeof TURNS; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn('size-4 flex-none', TURNS[direction], className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}
