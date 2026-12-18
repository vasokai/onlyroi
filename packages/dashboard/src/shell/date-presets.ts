import type { RangePreset } from '@onlyroi/ui';
import { COPY } from '../copy';

const DAY_MS = 86_400_000;
const dayText = (date: Date) => date.toLocaleDateString('en-CA');

/** The ranges people ask for most, ending today. */
export function datePresets(now: Date): RangePreset[] {
  const text = COPY.filters.presets;
  const today = dayText(now);
  const daysAgo = (days: number) => dayText(new Date(now.getTime() - days * DAY_MS));
  return [
    { label: text.all, range: { from: '', to: '' } },
    { label: text.last30, range: { from: daysAgo(29), to: today } },
    { label: text.last90, range: { from: daysAgo(89), to: today } },
    { label: text.thisYear, range: { from: `${now.getFullYear()}-01-01`, to: today } },
  ];
}
