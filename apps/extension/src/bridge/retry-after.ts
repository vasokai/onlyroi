/**
 * The firm's `Retry-After`, as milliseconds from now: either a number of seconds or a date.
 * A firm on another origin shows it only if it chose to expose the header, so it is often absent.
 */
export function retryAfterMs(response: Response, now = Date.now()): number | null {
  const header = response.headers.get('Retry-After');
  if (!header) return null;
  const seconds = Number(header);
  const ms = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - now;
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}
