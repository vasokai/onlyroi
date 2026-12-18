import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { FirmStatus } from '../data/types';

const FirmsContext = createContext<ReadonlyMap<string, FirmStatus>>(new Map());

export function FirmNamesProvider({ firms, children }: { firms: readonly FirmStatus[]; children: ReactNode }) {
  const bySlug = useMemo(() => new Map(firms.map((firm) => [firm.slug, firm])), [firms]);
  return <FirmsContext value={bySlug}>{children}</FirmsContext>;
}

export function useFirmName(): (slug: string) => string {
  const firms = useContext(FirmsContext);
  return useCallback((slug) => firms.get(slug)?.name ?? slug, [firms]);
}

/** The firm as the host knows it, for its logo; a firm the host has no entry for is `undefined`. */
export function useFirm(slug: string): FirmStatus | undefined {
  return useContext(FirmsContext).get(slug);
}

/** Every firm the host knows, by its slug, for a view that names several at once. */
export const useFirms = (): ReadonlyMap<string, FirmStatus> => useContext(FirmsContext);
