import type { ChallengeRow } from './challenge-rows';

export const CHALLENGE_FILTERS = ['all', 'paid', 'active'] as const;
export type ChallengeFilter = (typeof CHALLENGE_FILTERS)[number];

const MATCHES: Record<ChallengeFilter, (row: ChallengeRow) => boolean> = {
  all: () => true,
  paid: (row) => row.paidOut > 0,
  active: (row) => row.active,
};

export const filterChallenges = (rows: readonly ChallengeRow[], filter: ChallengeFilter): ChallengeRow[] =>
  rows.filter(MATCHES[filter]);

export function countChallenges(rows: readonly ChallengeRow[]): Record<ChallengeFilter, number> {
  const count = (filter: ChallengeFilter) => rows.filter(MATCHES[filter]).length;
  return { all: count('all'), paid: count('paid'), active: count('active') };
}
