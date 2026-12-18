function unwrap(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/** Reads a token from a JSON blob in localStorage; redux-persist stores each field as a JSON string again. */
export function storedToken(storageKey: string, field: string): string | undefined {
  const blob = unwrap(window.localStorage.getItem(storageKey));
  if (typeof blob !== 'object' || blob === null) return undefined;
  const token = unwrap((blob as Record<string, unknown>)[field]);
  return typeof token === 'string' && token !== '' ? token : undefined;
}
