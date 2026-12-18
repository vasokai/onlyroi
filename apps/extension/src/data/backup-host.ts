import { EMPTY_PROFILE } from '@onlyroi/core';
import type { BackupHost } from '@onlyroi/dashboard';
import { TRANSLATORS } from '@onlyroi/importers/translators';
import {
  backupSheets,
  buildDataset,
  collectBackup,
  readBackupSheets,
  restoreBackup,
  type Cell,
  type LocalRecordStore,
} from '@onlyroi/store';
import readExcelFile from 'read-excel-file/browser';
import writeExcelFile from 'write-excel-file/browser';
import { announceDataChanged } from './change-channel';
import { localProfileStore } from './local-profile-store';

const fileName = (now: Date) => `only-roi-${now.toISOString().slice(0, 10)}.xlsx`;

// A reader gives a date cell back as a Date; every cell we wrote was text, a number or empty.
const asCell = (value: unknown): Cell =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? value : null;

/** Export and restore for data kept in this browser: one spreadsheet file out, the same file back in. */
export function createBackupHost(store: LocalRecordStore): BackupHost {
  return {
    async exportFile() {
      const now = new Date();
      const profile = await localProfileStore.get();
      const [backup, { dataset }] = await Promise.all([
        collectBackup(store, profile.username === null ? null : profile, now.toISOString()),
        buildDataset(store, TRANSLATORS),
      ]);
      const sheets = backupSheets(backup, dataset).map(({ name, rows }) => ({ sheet: name, data: rows }));
      await writeExcelFile(sheets).toFile(fileName(now));
    },
    async restoreFile(file) {
      const sheets = await readExcelFile(file).catch(() => []);
      const backup = readBackupSheets(
        sheets.map(({ sheet, data }) => ({ name: sheet, rows: data.map((row) => row.map(asCell)) })),
      );
      if (!backup) return { ok: false, error: 'not-a-backup' };
      const { records, firms } = await restoreBackup(store, backup, new Date().toISOString());
      // A profile already set up here is this browser's own; the file's fills only an empty one.
      const current = await localProfileStore.get();
      if (backup.profile?.username && current.username === null) {
        await localProfileStore.save({ ...EMPTY_PROFILE, ...backup.profile, username: backup.profile.username });
      }
      announceDataChanged();
      return { ok: true, records, firms };
    },
  };
}
