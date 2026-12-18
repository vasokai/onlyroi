import type { RawRecord } from '@onlyroi/importers';
import { describe, expect, it } from 'vitest';
import type { RecordStore, SyncBatch } from '../types';

const T1 = '2026-12-01T10:00:00.000Z';
const T2 = '2026-12-02T10:00:00.000Z';
const trade = (externalId: string, pnl: number): RawRecord => ({
  kind: 'trade',
  externalId,
  data: { pnl, symbol: 'NAS100' },
});
const account = (externalId: string): RawRecord => ({ kind: 'account', externalId, data: { status: 'active' } });

export const syncOf = (records: RawRecord[], extra: Partial<SyncBatch> = {}): SyncBatch => ({
  records,
  settled: [],
  stillListed: [],
  firmLogin: null,
  ...extra,
});

const saved = (added: number, changed: number, unchanged: number) => ({
  status: 'saved',
  summary: { added, changed, unchanged },
});

/** Every adapter must pass the same behaviour, so the dashboard cannot tell them apart. */
export function describeStoreContract(name: string, create: () => RecordStore) {
  describe(`${name} store`, () => {
    it('does not duplicate on a second sync and reports what changed', async () => {
      const store = create();
      expect(await store.commitSync('acme', syncOf([trade('1', 10), trade('2', 20)]), T1)).toEqual(saved(2, 0, 0));
      expect(await store.commitSync('acme', syncOf([trade('1', 10), trade('2', 25), trade('3', 5)]), T2)).toEqual(
        saved(1, 1, 1),
      );
      const rows = await store.listRecords('acme');
      expect(rows).toHaveLength(3);
      const changed = rows.find((row) => row.externalId === '2');
      expect(changed).toMatchObject({ firstSeenAt: T1, updatedAt: T2, lastSeenAt: T2, data: { pnl: 25 } });
      expect(rows.find((row) => row.externalId === '1')).toMatchObject({ updatedAt: T1, lastSeenAt: T2 });
    });

    it('treats reordered keys as the same record', async () => {
      const store = create();
      await store.commitSync(
        'acme',
        syncOf([{ kind: 'account', externalId: 'a', data: { x: 1, y: { p: 1, q: 2 } } }]),
        T1,
      );
      const result = await store.commitSync(
        'acme',
        syncOf([{ kind: 'account', externalId: 'a', data: { y: { q: 2, p: 1 }, x: 1 } }]),
        T2,
      );
      expect(result).toEqual(saved(0, 0, 1));
    });

    it('keeps firms apart and the same id under different kinds apart', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([trade('1', 10), { kind: 'payout', externalId: '1', data: {} }]), T1);
      await store.commitSync('other', syncOf([trade('1', 99)]), T1);
      expect(await store.listRecords('acme')).toHaveLength(2);
      expect(await store.listRecords()).toHaveLength(3);
    });

    it('remembers settled accounts, connections and corrections', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([account('a1'), account('a2')], { settled: ['a1', 'a2'] }), T1);
      await store.commitSync('acme', syncOf([account('a3')], { settled: ['a3'], stillListed: ['a1', 'a2'] }), T2);
      expect((await store.listSettled('acme')).sort()).toEqual(['a1', 'a2', 'a3']);
      expect(await store.listSettled('other')).toEqual([]);

      expect(await store.getConnection('acme')).toMatchObject({ firm: 'acme', lastSyncedAt: null, autoSync: false });
      await store.saveConnection({ ...(await store.getConnection('acme')), autoSync: true, lastSyncedAt: T1 });
      expect(await store.listConnections()).toHaveLength(1);

      await store.setCorrection({ entityId: 'acme:c1', field: 'challenge.fee', value: 80 });
      await store.setCorrection({ entityId: 'acme:c1', field: 'challenge.fee', value: 89 });
      await store.setCorrection({ entityId: 'acme:c1', field: 'challenge.note', value: 'Coupon' });
      await store.setCorrection({ entityId: 'acme:c2', field: 'challenge.fee', value: 50 });
      await store.clearCorrection('acme:c2', 'challenge.fee');
      await store.clearCorrection('acme:c1', 'challenge.note');
      expect(await store.listCorrections()).toEqual([{ entityId: 'acme:c1', field: 'challenge.fee', value: 89 }]);
    });

    it('accepts a re-sync that only lists accounts already settled, and new accounts beside them', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([account('a1')], { settled: ['a1'] }), T1);
      expect(await store.commitSync('acme', syncOf([], { stillListed: ['a1'] }), T2)).toEqual(saved(0, 0, 0));
      expect(await store.commitSync('acme', syncOf([account('a2')], { stillListed: ['a1'] }), T2)).toEqual(
        saved(1, 0, 0),
      );
    });

    it('refuses a sync that shares nothing with the firm history, and saves none of it', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([account('a1'), trade('a1:1', 10)]), T1);
      const result = await store.commitSync(
        'acme',
        syncOf([account('f1'), trade('f1:1', 500)], { settled: ['f1'] }),
        T2,
      );
      expect(result).toEqual({ status: 'refused', refusal: 'other-login' });
      expect((await store.listRecords('acme')).map((row) => row.externalId).sort()).toEqual(['a1', 'a1:1']);
      expect(await store.listSettled('acme')).toEqual([]);
      // Another firm has its own history, and a sync that read nothing proves nothing either way.
      expect(await store.commitSync('other', syncOf([account('f1')]), T2)).toEqual(saved(1, 0, 0));
      expect(await store.commitSync('acme', syncOf([]), T2)).toEqual(saved(0, 0, 0));
    });

    it('lets a different login start over once the firm is deleted', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([account('a1')]), T1);
      await store.deleteFirm('acme');
      expect(await store.commitSync('acme', syncOf([account('f1')]), T2)).toEqual(saved(1, 0, 0));
    });

    it('deletes one firm completely and leaves the others', async () => {
      const store = create();
      await store.commitSync('acme', syncOf([trade('1', 10)], { settled: ['a1'] }), T1);
      await store.commitSync('other', syncOf([trade('1', 10)]), T1);
      await store.saveConnection({ ...(await store.getConnection('acme')), lastSyncedAt: T1 });
      await store.setCorrection({ entityId: 'acme:c1', field: 'challenge.fee', value: 89 });
      await store.setCorrection({ entityId: 'other:c1', field: 'challenge.fee', value: 70 });

      await store.deleteFirm('acme');
      expect(await store.listRecords('acme')).toEqual([]);
      expect(await store.listSettled('acme')).toEqual([]);
      expect(await store.listConnections()).toEqual([]);
      expect(await store.listCorrections()).toEqual([{ entityId: 'other:c1', field: 'challenge.fee', value: 70 }]);
      expect(await store.listRecords('other')).toHaveLength(1);

      await store.deleteEverything();
      expect(await store.listRecords()).toEqual([]);
    });
  });
}
