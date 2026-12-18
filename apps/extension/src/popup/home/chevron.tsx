import { cn } from '@onlyroi/ui';

export function Chevron({ direction = 'right', className }: { direction?: 'left' | 'right'; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn('size-4 flex-none', direction === 'left' && 'rotate-180', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  );
}
