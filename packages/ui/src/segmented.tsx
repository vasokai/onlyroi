'use client';

import { ToggleGroup } from 'radix-ui';
import { cn } from './cn';

export interface SegmentOption<TValue extends string> {
  value: TValue;
  label: string;
  /** How many items the choice holds, shown after its name. */
  count?: number;
}

interface SegmentedProps<TValue extends string> {
  /** Names the group for screen readers. */
  label: string;
  value: TValue;
  options: readonly SegmentOption<TValue>[];
  onChange(value: TValue): void;
  className?: string;
}

/** One choice out of a few, all in view at once. */
export function Segmented<TValue extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<TValue>) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      // Radix lets the pressed item be released; a choice here is never empty.
      onValueChange={(next) => {
        if (next) onChange(next as TValue);
      }}
      className={cn('inline-flex max-w-full min-w-0 gap-1 overflow-x-auto rounded-lg bg-white/[0.04] p-1', className)}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className="flex h-8 flex-none cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm whitespace-nowrap text-ink-medium transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover data-[state=on]:bg-white/10 data-[state=on]:text-ink data-[state=on]:shadow-[0_1px_2px_rgb(0_0_0/0.4)]"
        >
          {option.label}
          {option.count === undefined ? null : <span className="text-xs tabular-nums opacity-70">{option.count}</span>}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
