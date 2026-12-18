import type { Correction } from '@onlyroi/core';
import { commitLocally } from '../local-commit';
import { mergeRecord } from '../merge-record';
import {
  emptyConnection,
  type FirmConnection,
  type LocalRecordStore,
  type StoredRecord,
  type UpsertSummary,
} from '../types';

const recordKey = (firm: string, kind: string, externalId: string) => `${firm}|${kind}|${externalId}`;

export function createMemoryStore(): LocalRecordStore {
  const records = new Map<string, StoredRecord>();
  const settled = new Map<string, Set<string>>();
  const connections = new Map<string, FirmConnection>();
  const corrections = new Map<string, Correction>();
  const correctionKey = (entityId: string, field: string) => `${field}|${entityId}`;

  const store: LocalRecordStore = {
    commitSync: (firm, batch, now) => commitLocally(store, firm, batch, now),
    async upsertRecords(firm, incoming, now) {
      const summary: UpsertSummary = { added: 0, changed: 0, unchanged: 0 };
      for (const item of incoming) {
        const key = recordKey(firm, item.kind, item.externalId);
        const merged = mergeRecord(firm, records.get(key), item, now);
        records.set(key, merged.record);
        summary[merged.change] += 1;
      }
      return summary;
    },
    async listRecords(firm) {
      return [...records.values()].filter((record) => firm === undefined || record.firm === firm);
    },
    async listSettled(firm) {
      return [...(settled.get(firm) ?? [])];
    },
    async addSettled(firm, accountIds) {
      const ids = settled.get(firm) ?? new Set<string>();
      for (const id of accountIds) ids.add(id);
      settled.set(firm, ids);
    },
    async getConnection(firm) {
      return connections.get(firm) ?? emptyConnection(firm);
    },
    async listConnections() {
      return [...connections.values()];
    },
    async saveConnection(connection) {
      connections.set(connection.firm, connection);
    },
    async listCorrections() {
      return [...corrections.values()];
    },
    async setCorrection(correction) {
      corrections.set(correctionKey(correction.entityId, correction.field), correction);
    },
    async clearCorrection(entityId, field) {
      corrections.delete(correctionKey(entityId, field));
    },
    async deleteFirm(firm) {
      for (const [key, record] of records) if (record.firm === firm) records.delete(key);
      settled.delete(firm);
      connections.delete(firm);
      for (const [key, { entityId }] of corrections) if (entityId.startsWith(`${firm}:`)) corrections.delete(key);
    },
    async deleteEverything() {
      records.clear();
      settled.clear();
      connections.clear();
      corrections.clear();
    },
  };
  return store;
}
