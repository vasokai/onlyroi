import { describe, expect, it } from 'vitest';
import { countChallenges, filterChallenges } from './challenge-filter';
import type { ChallengeRow } from './challenge-rows';

const row = (id: string, net: number | null, paidOut = 0, active = false) =>
  ({ challenge: { id }, net, paidOut, active }) as unknown as ChallengeRow;
const ids = (rows: readonly ChallengeRow[]) => rows.map((entry) => entry.challenge.id);

const ROWS = [row('lost', -70), row('paid', 700, 770), row('running', -69, 0, true), row('no-fee', null)];

describe('filterChallenges', () => {
  it('keeps the challenges that paid, or the ones still running', () => {
    expect(ids(filterChallenges(ROWS, 'all'))).toEqual(['lost', 'paid', 'running', 'no-fee']);
    expect(ids(filterChallenges(ROWS, 'paid'))).toEqual(['paid']);
    expect(ids(filterChallenges(ROWS, 'active'))).toEqual(['running']);
  });

  it('counts each filter over all the rows, whichever is chosen', () => {
    expect(countChallenges(ROWS)).toEqual({ all: 4, paid: 1, active: 1 });
  });
});
