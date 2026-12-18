const ALIASES: Record<string, string> = {
  NDX100: 'NAS100',
  US100: 'NAS100',
  USTEC: 'NAS100',
  NDX: 'NAS100',
  XYZ100: 'NAS100',
  XAU: 'XAUUSD',
};

/** One name per instrument across firms, so statistics by symbol add up. */
export function normalizeSymbol(raw: string): string {
  const base = raw.toUpperCase().replace('-USD-PERP', '').replace('-PERP', '').split('.')[0] ?? raw;
  return ALIASES[base] ?? base;
}
