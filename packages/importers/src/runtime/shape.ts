import { UnexpectedResponseError } from '../contract/errors';
import { isJsonObject, type JsonObject } from '../contract/json';

/** Collectors read responses through these, so a firm that changes its API fails loudly instead of importing nothing. */
export function objectAt(value: unknown, step: string): JsonObject {
  if (!isJsonObject(value)) throw new UnexpectedResponseError(step);
  return value;
}

export function arrayAt(value: unknown, key: string, step: string): unknown[] {
  const list = objectAt(value, step)[key];
  if (!Array.isArray(list)) throw new UnexpectedResponseError(step);
  return list;
}

export function arrayOf(value: unknown, step: string): unknown[] {
  if (!Array.isArray(value)) throw new UnexpectedResponseError(step);
  return value;
}

export function idOf(row: unknown, key: string, step: string): string {
  const id = objectAt(row, step)[key];
  if (typeof id !== 'string' && typeof id !== 'number') throw new UnexpectedResponseError(step);
  return String(id);
}
