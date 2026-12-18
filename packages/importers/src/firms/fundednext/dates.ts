import type { JsonValue } from '../../contract/json';
import { toIso, toNumber } from '../../shared';

const WALL_CLOCK = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})$/;
const ORDER_DATE = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4}), (\d{1,2}):(\d{2}) (AM|PM)$/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function unixSecondsIso(value: JsonValue | undefined): string | null {
  const seconds = toNumber(value);
  return seconds === null ? null : toIso(seconds * 1000);
}

// No zone is stated on "YYYY-MM-DD HH:MM:SS"; read as UTC like the trade times.
export function wallClockIso(value: JsonValue | undefined): string | null {
  const match = typeof value === 'string' ? WALL_CLOCK.exec(value) : null;
  return match ? toIso(`${match[1]}T${match[2]}Z`) : null;
}

export function orderDateIso(value: JsonValue | undefined): string | null {
  const match = typeof value === 'string' ? ORDER_DATE.exec(value) : null;
  if (!match) return null;
  const [, day, month, year, hour, minute, half] = match;
  const monthIndex = MONTHS.indexOf(month ?? '');
  if (monthIndex < 0) return null;
  const hours = (Number(hour) % 12) + (half === 'PM' ? 12 : 0);
  return toIso(Date.UTC(Number(year), monthIndex, Number(day), hours, Number(minute)));
}

export function anyDateIso(value: JsonValue | undefined): string | null {
  return wallClockIso(value) ?? orderDateIso(value) ?? toIso(value);
}
