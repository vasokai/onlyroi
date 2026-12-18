import { computeOverview, EMPTY_PROFILE, type Dataset } from '@onlyroi/core';
import type { FirmTranslator, RawRecord } from '@onlyroi/importers';
import { describe, expect, it } from 'vitest';
import { buildDataset } from '../build-dataset';
import { createMemoryStore } from '../memory/memory-store';
import { collectBackup, restoreBackup } from './backup';
import { BACKUP_TABS, TABS } from './sheet-copy';
import { backupSheets, readBackupSheets, type Sheet } from './sheets';

const FIRM = 'acme';
const T1 = '2026-12-01T10:00:00.000Z';
const T2 = '2026-12-02T10:00:00.000Z';

const RECORDS: RawRecord[] = [
  { kind: 'account', externalId: '20000001', data: { size: 10000, startedAt: '2026-07-01T12:00:00.000Z' } },
  {
    kind: 'payout',
    externalId: 'a1b2c3d4e5f6',
    data: { account: '20000001', amount: 402.32, requestedAt: '2026-08-01T12:00:00.000Z' },
  },
  {
    kind: 'trade',
    externalId: '20000001:57000001',
    data: { account: '20000001', pnl: 400, openedAt: '2026-07-10T14:00:00.000Z', closedAt: '2026-07-10T15:00:00.000Z' },
  },
];

const id = (externalId: unknown) => `${FIRM}:${String(externalId)}`;
const of = (records: readonly RawRecord[], kind: RawRecord['kind']) => records.filter((row) => row.kind === kind);

// A stand-in for a firm's importer, so the backup is tested against no real firm's records.
const ACME: FirmTranslator = {
  meta: { slug: FIRM } as FirmTranslator['meta'],
  translate: (records): Dataset => ({
    challenges: of(records, 'account').map(({ externalId, data }) => ({
      id: id(externalId),
      firm: FIRM,
      externalId,
      program: 'Two Step',
      size: Number(data.size),
      purchasedAt: String(data.startedAt),
      fee: null,
      feeSource: 'unknown',
      accountIds: [id(externalId)],
    })),
    accounts: of(records, 'account').map(({ externalId, data }) => ({
      id: id(externalId),
      firm: FIRM,
      externalId,
      phase: 'funded',
      status: 'active',
      failReason: null,
      startedAt: String(data.startedAt),
      endedAt: null,
      size: Number(data.size),
      balance: null,
      nextAccountId: null,
    })),
    payouts: of(records, 'payout').map(({ externalId, data }) => ({
      id: id(externalId),
      firm: FIRM,
      externalId,
      accountId: id(data.account),
      requestedAt: String(data.requestedAt),
      status: 'approved',
      listedAmount: Number(data.amount),
      traderShare: 1,
    })),
    trades: of(records, 'trade').map(({ externalId, data }) => ({
      id: id(externalId),
      firm: FIRM,
      accountId: id(data.account),
      ticket: externalId,
      symbol: 'NDX100',
      side: 'buy',
      quantity: 0.5,
      openedAt: String(data.openedAt),
      openPrice: null,
      closedAt: String(data.closedAt),
      closePrice: null,
      stopLoss: null,
      takeProfit: null,
      pnl: Number(data.pnl),
    })),
  }),
};
const TRANSLATORS = [ACME];

async function filled() {
  const store = createMemoryStore();
  await store.commitSync(FIRM, { records: RECORDS, settled: ['20000001'], stillListed: [], firmLogin: null }, T1);
  const { dataset } = await buildDataset(store, TRANSLATORS);
  const [challenge] = dataset.challenges;
  if (!challenge) throw new Error('the sample has no challenge');
  await store.setCorrection({ entityId: challenge.id, field: 'challenge.fee', value: 99 });
  return store;
}

// What a spreadsheet reader hands back: the same rows, with an id made of digits turned into a number.
const asRead = (sheets: Sheet[]): Sheet[] =>
  sheets.map((sheet) => ({
    name: sheet.name,
    rows: sheet.rows.map((row) =>
      row.map((cell) => (typeof cell === 'string' && /^\d+$/.test(cell) ? Number(cell) : cell)),
    ),
  }));

describe('backup', () => {
  it('restores into an empty store everything the export held, with the same results', async () => {
    const store = await filled();
    const profile = { ...EMPTY_PROFILE, username: 'trader' };
    const backup = await collectBackup(store, profile, T2);
    const { dataset } = await buildDataset(store, TRANSLATORS);

    const read = readBackupSheets(asRead(backupSheets(backup, dataset)));
    expect(read?.profile).toEqual(profile);

    const fresh = createMemoryStore();
    if (!read) throw new Error('the backup did not read back');
    expect(await restoreBackup(fresh, read, T2)).toEqual({ firms: 1, records: RECORDS.length });
    const restored = await buildDataset(fresh, TRANSLATORS);
    expect(computeOverview(restored.dataset)).toEqual(computeOverview(dataset));
    expect(await fresh.listSettled(FIRM)).toEqual(['20000001']);
    expect(await fresh.listCorrections()).toEqual(await store.listCorrections());
  });

  it('writes one obvious money column per tab, and says what each tab is', async () => {
    const store = await filled();
    const { dataset } = await buildDataset(store, TRANSLATORS);
    const sheets = backupSheets(await collectBackup(store, null, T2), dataset);
    const headers = (name: string) => sheets.find((sheet) => sheet.name === name)?.rows[0];
    expect(sheets[0]?.name).toBe(TABS.readMe);
    expect(headers(TABS.payouts)).toContain('amountReceived');
    expect(headers(TABS.trades)).toContain('profitOrLoss');
    expect(headers(TABS.trades)).not.toContain('pnl');
    const payouts = sheets.find((sheet) => sheet.name === TABS.payouts)?.rows ?? [];
    expect(payouts[1]?.[payouts[0]?.indexOf('amountReceived') ?? -1]).toBe(402.32);
  });

  it('adds to what is already there and removes nothing', async () => {
    const store = await filled();
    const { dataset } = await buildDataset(store, TRANSLATORS);
    const backup = await collectBackup(store, null, T2);
    const other = createMemoryStore();
    await other.upsertRecords('ftmo', [{ kind: 'account', externalId: 'kept', data: {} }], T1);
    await restoreBackup(other, backup, T2);
    expect((await other.listRecords('ftmo')).map((record) => record.externalId)).toEqual(['kept']);
    expect(await other.listRecords(FIRM)).toHaveLength(RECORDS.length);
    expect(dataset.trades).toHaveLength(1);
  });

  it('refuses a file that is not a backup, or whose backup tabs were changed', () => {
    expect(readBackupSheets([{ name: 'Sheet1', rows: [['a'], ['b']] }])).toBeNull();
    expect(
      readBackupSheets([
        {
          name: BACKUP_TABS.info,
          rows: [
            ['key', 'value'],
            ['version', 1],
            ['exportedAt', T2],
            ['profile', 'null'],
          ],
        },
        { name: BACKUP_TABS.records, rows: [['firm'], [FIRM, 'not-a-kind', '1', T1, T1, T1, '{}']] },
      ]),
    ).toBeNull();
  });
});
