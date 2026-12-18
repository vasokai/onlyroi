import type { InputHTMLAttributes } from 'react';
import { cn } from './cn';
import { SearchIcon } from './icons/search-icon';

interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** The accessible name; it is also shown as the hint inside the empty field. */
  label: string;
}

/** A search box with the same surface as the pickers it sits beside. */
export function SearchField({ label, className, ...props }: SearchFieldProps) {
  return (
    <label
      className={cn(
        'flex h-10 min-w-0 items-center gap-2 rounded-md bg-white/[0.06] px-3 text-ink-muted transition-colors duration-200 focus-within:bg-white/10 focus-within:outline-2 focus-within:outline-accent-hover',
        className,
      )}
    >
      <SearchIcon />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </label>
  );
}
