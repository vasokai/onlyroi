import type { FirmSummary } from '@onlyroi/core';

export const FIRM_SORTS = ['best', 'worst', 'roi', 'challenges'] as const;
export type FirmSort = (typeof FIRM_SORTS)[number];

const byRoi = (summary: FirmSummary) => summary.overview.roi ?? Number.NEGATIVE_INFINITY;

const COMPARE: Record<FirmSort, (a: FirmSummary, b: FirmSummary) => number> = {
  best: (a, b) => b.overview.net - a.overview.net,
  worst: (a, b) => a.overview.net - b.overview.net,
  roi: (a, b) => byRoi(b) - byRoi(a),
  challenges: (a, b) => b.overview.challengeCount - a.overview.challengeCount,
};

export function sortFirms(rows: readonly FirmSummary[], sort: FirmSort): FirmSummary[] {
  return rows.toSorted(COMPARE[sort]);
}
