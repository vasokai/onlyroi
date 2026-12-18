import { isJsonObject, type JsonObject, type JsonValue } from '../contract/json';

function read(source: JsonObject, path: string): JsonValue | undefined {
  let current: JsonValue | undefined = source;
  for (const key of path.split('.')) {
    if (!isJsonObject(current)) return undefined;
    current = current[key];
  }
  return current;
}

/** The allow-list: a field that is not named here never leaves the page. Dotted paths read nested values. */
export function pickFields(source: unknown, paths: readonly string[]): JsonObject {
  const picked: JsonObject = {};
  if (!isJsonObject(source)) return picked;
  for (const path of paths) {
    const value = read(source, path);
    if (value !== undefined) picked[path] = value;
  }
  return picked;
}
