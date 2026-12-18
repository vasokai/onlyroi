import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed: boolean;
}

/** One choice among several that can each be on or off. */
export function Chip({ pressed, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors duration-200',
        'focus-visible:outline-2 focus-visible:outline-accent-hover disabled:cursor-not-allowed disabled:opacity-40',
        pressed ? 'bg-accent-soft text-accent' : 'bg-white/[0.06] text-ink-medium hover:bg-white/10 hover:text-ink',
        className,
      )}
      {...props}
    />
  );
}
