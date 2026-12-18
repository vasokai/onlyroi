import { COPY } from '../copy';

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const MINUTE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const formatDay = (iso: string | null) => (iso ? DAY.format(new Date(iso)) : COPY.none);
export const formatMinute = (iso: string | null) => (iso ? MINUTE.format(new Date(iso)) : COPY.none);
const LOCAL_MINUTE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** In the reader's own time zone; everything about trades stays in UTC. */
export const formatLocalMinute = (iso: string | null) => (iso ? LOCAL_MINUTE.format(new Date(iso)) : COPY.none);
export const formatMonth = (month: string) => MONTH.format(new Date(`${month}-01T00:00:00Z`));
export const formatWeekday = (index: string) => WEEKDAYS[Number(index)] ?? index;
