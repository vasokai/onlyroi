import type { JsonValue } from '../../contract/json';
import { toIso } from '../../shared';

const WALL_CLOCK = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})$/;

// A date without a zone is read as UTC.
export function toUtcIso(value: JsonValue | undefined): string | null {
  const match = typeof value === 'string' ? WALL_CLOCK.exec(value) : null;
  return match ? toIso(`${match[1]}T${match[2]}Z`) : toIso(value);
}
