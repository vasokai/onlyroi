import type { FirmCategory, FirmMeta } from '@onlyroi/importers';

/** A search looks across every market; with no search, only the selected market is listed. */
export function filterFirms(firms: readonly FirmMeta[], category: FirmCategory, search: string): FirmMeta[] {
  const query = search.trim().toLowerCase();
  if (query) return firms.filter((firm) => firm.name.toLowerCase().includes(query));
  return firms.filter((firm) => firm.categories.includes(category));
}
