import { openDB, type IDBPDatabase } from 'idb';
import { DATABASE_NAME, DATABASE_VERSION, type TradingRoiSchema } from './schema';

export function openDatabase(name = DATABASE_NAME): Promise<IDBPDatabase<TradingRoiSchema>> {
  return openDB<TradingRoiSchema>(name, DATABASE_VERSION, {
    async upgrade(database, oldVersion, _newVersion, transaction) {
      if (oldVersion < 1) {
        const records = database.createObjectStore('records', { keyPath: ['firm', 'kind', 'externalId'] });
        records.createIndex('firm', 'firm');
        const settled = database.createObjectStore('settled', { keyPath: ['firm', 'accountId'] });
        settled.createIndex('firm', 'firm');
        database.createObjectStore('connections', { keyPath: 'firm' });
      }
      if (oldVersion < 2) {
        const corrections = database.createObjectStore('corrections', { keyPath: ['entityId', 'field'] });
        if (!database.objectStoreNames.contains('feeOverrides')) return;
        for (const { challengeId, fee } of await transaction.objectStore('feeOverrides').getAll()) {
          await corrections.put({ entityId: challengeId, field: 'challenge.fee', value: fee });
        }
        database.deleteObjectStore('feeOverrides');
      }
    },
  });
}
