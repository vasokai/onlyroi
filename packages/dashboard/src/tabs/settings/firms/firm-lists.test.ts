import { describe, expect, it } from 'vitest';
import type { FirmStatus } from '../../../data/types';
import { firmLists } from './firm-lists';

const firm = (slug: string, syncState: FirmStatus['syncState'], syncing = false): FirmStatus => ({
  slug,
  name: slug,
  dashboardUrl: `https://${slug}.example`,
  logoUrl: undefined,
  syncState,
  lastSyncedAt: null,
  categories: ['cfd'],
  phaseLinks: 'reported',
  syncing,
});

describe('firmLists', () => {
  it('lists a firm on its first sync as connected, and no longer offers it to connect', () => {
    const lists = firmLists([firm('a', 'never', true), firm('b', 'never'), firm('c', 'success')]);
    expect(lists.connected.map((item) => item.slug)).toEqual(['a', 'c']);
    expect(lists.available.map((item) => item.slug)).toEqual(['b']);
  });
});
