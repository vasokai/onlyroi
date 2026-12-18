import { isJsonObject } from '../contract/json';

const MAX_DEPTH = 24;

/** A server-component payload is one `id:json` entry per line; entries that are not JSON are skipped. */
export function flightRows(payload: string): unknown[] {
  const rows: unknown[] = [];
  for (const line of payload.split('\n')) {
    const colon = line.indexOf(':');
    if (colon < 1) continue;
    const text = line.slice(colon + 1);
    if (!text.startsWith('[') && !text.startsWith('{')) continue;
    try {
      rows.push(JSON.parse(text));
    } catch {
      // Not JSON after all: a module reference or a text chunk.
    }
  }
  return rows;
}

/** Every value stored under `key` anywhere in the payload, in document order. */
export function flightProps(node: unknown, key: string, depth = 0): unknown[] {
  if (depth > MAX_DEPTH || node === null || typeof node !== 'object') return [];
  const own = isJsonObject(node) && key in node ? [node[key]] : [];
  const children = Array.isArray(node) ? node : Object.values(node);
  return [...own, ...children.flatMap((child) => flightProps(child, key, depth + 1))];
}

/** The first value stored under `key` anywhere in the payload, searched depth-first; undefined when absent. */
export function flightProp(node: unknown, key: string, depth = 0): unknown {
  if (depth > MAX_DEPTH || node === null || typeof node !== 'object') return undefined;
  if (isJsonObject(node) && key in node) return node[key];
  for (const child of Array.isArray(node) ? node : Object.values(node)) {
    const found = flightProp(child, key, depth + 1);
    if (found !== undefined) return found;
  }
  return undefined;
}
