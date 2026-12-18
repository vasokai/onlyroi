import type { IDBPDatabase } from 'idb';
import { commitLocally } from '../local-commit';
import { mergeRecord } from '../merge-record';
import { emptyConnection, type LocalRecordStore, type UpsertSummary } from '../types';
import { openDatabase } from './open';
import type { TradingRoiSchema } from './schema';

type Database = IDBPDatabase<TradingRoiSchema>;

async function deleteFirmRows(database: Database, firm: string) {
  const transaction = database.transaction(['records', 'settled', 'connections', 'corrections'], 'readwrite');
  for (const name of ['records', 'settled'] as const) {
    const index = transaction.objectStore(name).index('firm');
    for (let cursor = await index.openCursor(firm); cursor; cursor = await cursor.continue()) await cursor.delete();
  }
  await transaction.objectStore('connections').delete(firm);
  const corrections = transaction.objectStore('corrections');
  for (let cursor = await corrections.openCursor(); cursor; cursor = await cursor.continue()) {
    if (cursor.value.entityId.startsWith(`${firm}:`)) await cursor.delete();
  }
  await transaction.done;
}

export function createIndexedDbStore(databaseName?: string): LocalRecordStore {
  let opened: Promise<Database> | undefined;
  const database = () => (opened ??= openDatabase(databaseName));

  const store: LocalRecordStore = {
    commitSync: (firm, batch, now) => commitLocally(store, firm, batch, now),
    async upsertRecords(firm, incoming, now) {
      const summary: UpsertSummary = { added: 0, changed: 0, unchanged: 0 };
      const transaction = (await database()).transaction('records', 'readwrite');
      for (const item of incoming) {
        const existing = await transaction.store.get([firm, item.kind, item.externalId]);
        const merged = mergeRecord(firm, existing, item, now);
        await transaction.store.put(merged.record);
        summary[merged.change] += 1;
      }
      await transaction.done;
      return summary;
    },
    async listRecords(firm) {
      const db = await database();
      return firm === undefined ? db.getAll('records') : db.getAllFromIndex('records', 'firm', firm);
    },
    async listSettled(firm) {
      const rows = await (await database()).getAllFromIndex('settled', 'firm', firm);
      return rows.map((row) => row.accountId);
    },
    async addSettled(firm, accountIds) {
      const transaction = (await database()).transaction('settled', 'readwrite');
      await Promise.all(accountIds.map((accountId) => transaction.store.put({ firm, accountId })));
      await transaction.done;
    },
    async getConnection(firm) {
      return (await (await database()).get('connections', firm)) ?? emptyConnection(firm);
    },
    async listConnections() {
      return (await database()).getAll('connections');
    },
    async saveConnection(connection) {
      await (await database()).put('connections', connection);
    },
    async listCorrections() {
      return (await database()).getAll('corrections');
    },
    async setCorrection(correction) {
      await (await database()).put('corrections', correction);
    },
    async clearCorrection(entityId, field) {
      await (await database()).delete('corrections', [entityId, field]);
    },
    async deleteFirm(firm) {
      await deleteFirmRows(await database(), firm);
    },
    async deleteEverything() {
      const db = await database();
      await Promise.all((['records', 'settled', 'connections', 'corrections'] as const).map((name) => db.clear(name)));
    },
  };
  return store;
}
