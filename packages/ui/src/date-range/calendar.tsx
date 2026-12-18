'use client';

import { DayPicker, type DateRange } from 'react-day-picker';
import { ChevronIcon } from '../icons/chevron-icon';

const NAV_BUTTON =
  'flex size-7 cursor-pointer items-center justify-center rounded-md text-ink-medium transition-colors duration-200 hover:bg-white/8 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover';

// The library's stylesheet is not loaded, so every part it draws is given its look here.
const CLASS_NAMES = {
  root: 'p-1.5',
  months: 'relative',
  month: 'flex flex-col gap-2',
  month_caption: 'flex h-7 items-center px-1',
  caption_label: 'text-sm font-medium text-ink',
  nav: 'absolute top-0 right-0 flex gap-1',
  button_previous: NAV_BUTTON,
  button_next: NAV_BUTTON,
  month_grid: 'border-collapse',
  weekday: 'size-9 text-center text-xs font-normal text-ink-dim',
  day: 'size-9 p-0 text-center text-sm',
  day_button:
    'size-9 cursor-pointer rounded-md text-ink-medium tabular-nums transition-colors duration-150 hover:bg-white/8 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover',
  today: '[&>button]:text-accent',
  outside: '[&>button]:text-ink-dim',
  disabled: '[&>button]:cursor-not-allowed [&>button]:opacity-40',
  range_middle: 'bg-accent-soft [&>button]:rounded-none [&>button]:text-ink',
  range_start:
    'rounded-l-md bg-accent-soft [&>button]:bg-accent [&>button]:text-on-accent [&>button]:hover:bg-accent-hover',
  range_end:
    'rounded-r-md bg-accent-soft [&>button]:bg-accent [&>button]:text-on-accent [&>button]:hover:bg-accent-hover',
  hidden: 'invisible',
} as const;

interface CalendarProps {
  selected: DateRange | undefined;
  onSelect(range: DateRange | undefined): void;
}

export function Calendar({ selected, onSelect }: CalendarProps) {
  return (
    <DayPicker
      mode="range"
      selected={selected}
      onSelect={onSelect}
      defaultMonth={selected?.to ?? selected?.from}
      showOutsideDays
      weekStartsOn={1}
      classNames={CLASS_NAMES}
      components={{
        Chevron: ({ orientation }) => <ChevronIcon direction={orientation ?? 'down'} />,
      }}
    />
  );
}
