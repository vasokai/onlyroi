import type { Dataset } from '@onlyroi/core';
import type { DashboardData } from './types';

const KINDS = ['challenges', 'accounts', 'payouts', 'trades'] as const;

/**
 * While a firm is being read, what is stored for it is part old and part new. Its figures stay as they were
 * shown before the sync began, or stay out if they were never shown, and change once when the sync ends.
 */
export function heldData(shown: DashboardData | null, next: DashboardData): DashboardData {
  const syncing = new Set(next.firms.filter((firm) => firm.syncing).map((firm) => firm.slug));
  if (syncing.size === 0) return next;
  const dataset = {} as Dataset;
  for (const kind of KINDS) {
    const settled = next.dataset[kind].filter((row) => !syncing.has(row.firm));
    const held = shown?.dataset[kind].filter((row) => syncing.has(row.firm)) ?? [];
    Object.assign(dataset, { [kind]: [...settled, ...held] });
  }
  return { ...next, dataset };
}
