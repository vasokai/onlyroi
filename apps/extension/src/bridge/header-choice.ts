import type { HeaderPreference } from '@onlyroi/importers';

function jwtPayload(value: string): Record<string, unknown> | null {
  const [, payload] = value.replace(/^Bearer\s+/i, '').split('.');
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const parsed: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** The latest of the values seen, oldest first, that the preference accepts. */
export function chooseHeader(seen: readonly string[], prefer?: HeaderPreference): string | undefined {
  const fits = (value: string) => {
    if (!prefer) return true;
    const payload = jwtPayload(value);
    return payload !== null && payload[prefer.jwtWithoutClaim] == null;
  };
  return seen.findLast(fits);
}
