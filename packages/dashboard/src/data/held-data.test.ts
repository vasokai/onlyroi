import { EMPTY_DATASET, EMPTY_PROFILE, type Challenge } from '@onlyroi/core';
import { describe, expect, it } from 'vitest';
import { heldData } from './held-data';
import type { DashboardData, FirmStatus } from './types';

const firm = (slug: string, syncing: boolean): FirmStatus => ({
  slug,
  name: slug,
  dashboardUrl: '',
  syncState: 'success',
  lastSyncedAt: null,
  categories: [],
  phaseLinks: 'reported',
  syncing,
});

const challenge = (id: string, firmSlug: string): Challenge => ({
  id,
  firm: firmSlug,
  externalId: id,
  program: '',
  size: 0,
  purchasedAt: null,
  fee: null,
  feeSource: 'unknown',
  accountIds: [],
});

const data = (firms: FirmStatus[], challenges: Challenge[]): DashboardData => ({
  firms,
  profile: EMPTY_PROFILE,
  brokenFirms: [],
  dataset: { ...EMPTY_DATASET, challenges },
});

const ids = (held: DashboardData) => held.dataset.challenges.map((row) => row.id).sort();

describe('heldData', () => {
  const before = data([firm('a', false), firm('b', false)], [challenge('a1', 'a'), challenge('b1', 'b')]);
  const during = data(
    [firm('a', true), firm('b', false)],
    [challenge('a1', 'a'), challenge('a2', 'a'), challenge('b1', 'b'), challenge('b2', 'b')],
  );

  it('keeps a syncing firm as it was shown, while other firms move on', () => {
    expect(ids(heldData(before, during))).toEqual(['a1', 'b1', 'b2']);
  });

  it('leaves a syncing firm out when nothing of it was shown before', () => {
    expect(ids(heldData(null, during))).toEqual(['b1', 'b2']);
  });

  it('shows everything once no firm is syncing', () => {
    const after = { ...during, firms: [firm('a', false), firm('b', false)] };
    expect(heldData(heldData(before, during), after)).toBe(after);
  });
});
