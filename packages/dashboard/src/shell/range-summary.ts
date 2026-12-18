import type { DayRange } from '@onlyroi/ui';
import { COPY } from '../copy';

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const day = (text: string) => DAY.format(new Date(`${text}T00:00:00Z`));

/** What the closed date control says. */
export function rangeSummary({ from, to }: DayRange): string {
  const text = COPY.filters;
  if (from && to) return from === to ? day(from) : `${day(from)} – ${day(to)}`;
  if (from) return text.since(day(from));
  if (to) return text.until(day(to));
  return text.presets.all;
}
