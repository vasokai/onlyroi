import { cn } from '../cn';

export function CrossMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn('size-4 flex-none', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    >
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  );
}
