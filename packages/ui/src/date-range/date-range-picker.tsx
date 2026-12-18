'use client';

import { Popover } from 'radix-ui';
import { cn } from '../cn';
import { POPUP_CLASS, TRIGGER_CLASS } from '../control';
import { CalendarIcon } from '../icons/calendar-icon';
import { Calendar } from './calendar';
import { fromDayText, toDayText } from './day-text';

/** Days as `2026-06-01`; an empty end is open. */
export interface DayRange {
  from: string;
  to: string;
}

export interface RangePreset {
  label: string;
  range: DayRange;
}

interface DateRangePickerProps {
  /** The accessible name; the control itself shows the chosen days. */
  label: string;
  /** What the control says for the range as it stands, e.g. "All time" or "1 Jun – 30 Jun 2026". */
  summary: string;
  value: DayRange;
  presets: readonly RangePreset[];
  onChange(range: DayRange): void;
  className?: string;
}

const same = (a: DayRange, b: DayRange) => a.from === b.from && a.to === b.to;

export function DateRangePicker({ label, summary, value, presets, onChange, className }: DateRangePickerProps) {
  const selected = { from: fromDayText(value.from), to: fromDayText(value.to) };
  return (
    <Popover.Root>
      <Popover.Trigger aria-label={label} className={cn(TRIGGER_CLASS, className)}>
        <span className="text-ink-muted">
          <CalendarIcon />
        </span>
        <span className="truncate">{summary}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={6} collisionPadding={8} className={POPUP_CLASS}>
          <ul className="flex flex-wrap gap-1 px-1.5 pt-1.5">
            {presets.map((preset) => (
              <li key={preset.label}>
                <button
                  type="button"
                  aria-pressed={same(preset.range, value)}
                  onClick={() => onChange(preset.range)}
                  className="h-7 cursor-pointer rounded-md bg-white/[0.06] px-2 text-xs text-ink-medium transition-colors duration-200 hover:bg-white/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-hover aria-pressed:bg-accent-soft aria-pressed:text-accent"
                >
                  {preset.label}
                </button>
              </li>
            ))}
          </ul>
          <Calendar
            selected={selected.from || selected.to ? selected : undefined}
            onSelect={(range) =>
              onChange({ from: range?.from ? toDayText(range.from) : '', to: range?.to ? toDayText(range.to) : '' })
            }
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
