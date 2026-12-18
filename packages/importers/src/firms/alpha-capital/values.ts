import type { JsonValue } from '../../contract/json';
import { toIso, toNumber } from '../../shared/values';

const NO_OFFSET = /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

// Trade times arrive as UTC without a `Z`; Date.parse would read them as local time.
export function utcIso(value: JsonValue | undefined): string | null {
  return toIso(typeof value === 'string' && NO_OFFSET.test(value) ? `${value}Z` : value);
}

export function positiveOrNull(value: JsonValue | undefined): number | null {
  const parsed = toNumber(value);
  return parsed !== null && parsed > 0 ? parsed : null;
}

export function lookup<T>(map: Readonly<Record<string, T>>, key: JsonValue | undefined): T | undefined {
  return typeof key === 'string' && Object.hasOwn(map, key) ? map[key] : undefined;
}
