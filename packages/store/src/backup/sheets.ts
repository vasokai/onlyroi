import {
  computeByFirm,
  computeMonthly,
  computeOverview,
  payoutValue,
  type Dataset,
  type Overview,
} from '@onlyroi/core';
import { backupSchema, type Backup } from './backup';
import { BACKUP_TABS, README, SUMMARY_LABELS, TABS } from './sheet-copy';

export type Cell = string | number | boolean | null;

/** One tab of the file: its name, then a header row and the rows under it. */
export interface Sheet {
  name: string;
  rows: Cell[][];
}

type Column<Row> = readonly [header: string, value: (row: Row) => Cell];

const table = <Row>(name: string, rows: readonly Row[], columns: readonly Column<Row>[]): Sheet => ({
  name,
  rows: [columns.map(([header]) => header), ...rows.map((row) => columns.map(([, value]) => value(row)))],
});

const overviewColumns = <Row>(of: (row: Row) => Overview): Column<Row>[] => [
  ['payoutsReceived', (row) => of(row).payoutsReceived],
  ['feesPaid', (row) => of(row).feesPaid],
  ['netResult', (row) => of(row).net],
  ['roiPercent', (row) => percent(of(row).roi)],
  ['challengeCount', (row) => of(row).challengeCount],
  ['payoutCount', (row) => of(row).payoutCount],
];

const percent = (ratio: number | null) => (ratio === null ? null : Math.round(ratio * 1000) / 10);

function summary(dataset: Dataset): Sheet {
  const overview = computeOverview(dataset);
  const figures: Record<keyof typeof SUMMARY_LABELS, Cell> = {
    payoutsReceived: overview.payoutsReceived,
    feesPaid: overview.feesPaid,
    net: overview.net,
    roi: percent(overview.roi),
    payoutsPending: overview.payoutsPending,
    challengeCount: overview.challengeCount,
    feesUnknownCount: overview.feesUnknownCount,
    payoutCount: overview.payoutCount,
    tradeCount: dataset.trades.length,
  };
  const names = Object.keys(SUMMARY_LABELS) as (keyof typeof SUMMARY_LABELS)[];
  return {
    name: TABS.summary,
    rows: [['measure', 'value'], ...names.map((name) => [SUMMARY_LABELS[name], figures[name]])],
  };
}

/** The tabs a person or an AI reads: the worked-out figures first, then every row behind them. */
function readable(dataset: Dataset): Sheet[] {
  return [
    summary(dataset),
    table(TABS.monthly, computeMonthly(dataset), [
      ['month', (row) => row.month],
      ['payoutsReceived', (row) => row.payouts],
      ['feesPaid', (row) => row.fees],
      ['netResult', (row) => row.net],
      ['cumulativeNetResult', (row) => row.cumulativeNet],
      ['tradingProfitOrLoss', (row) => row.tradingPnl],
      ['challengeCount', (row) => row.challengeCount],
      ['tradeCount', (row) => row.tradeCount],
    ]),
    table(TABS.byFirm, computeByFirm(dataset), [
      ['firm', (row) => row.firm],
      ...overviewColumns<ReturnType<typeof computeByFirm>[number]>((row) => row.overview),
      ['tradeCount', (row) => row.tradeCount],
    ]),
    table(TABS.challenges, dataset.challenges, [
      ['challengeId', (row) => row.id],
      ['firm', (row) => row.firm],
      ['program', (row) => row.program],
      ['accountSize', (row) => row.size],
      ['purchasedAt', (row) => row.purchasedAt],
      ['feePaid', (row) => row.fee],
      ['feeSource', (row) => row.feeSource],
      ['accountIds', (row) => row.accountIds.join(', ')],
      ['note', (row) => row.note ?? null],
    ]),
    table(TABS.accounts, dataset.accounts, [
      ['accountId', (row) => row.id],
      ['firm', (row) => row.firm],
      ['firmAccountNumber', (row) => row.externalId],
      ['phase', (row) => row.phase],
      ['status', (row) => row.status],
      ['failReason', (row) => row.failReason],
      ['startedAt', (row) => row.startedAt],
      ['endedAt', (row) => row.endedAt],
      ['accountSize', (row) => row.size],
      ['balance', (row) => row.balance],
      ['nextAccountId', (row) => row.nextAccountId],
      ['note', (row) => row.note ?? null],
    ]),
    table(TABS.payouts, dataset.payouts, [
      ['payoutId', (row) => row.id],
      ['firm', (row) => row.firm],
      ['accountId', (row) => row.accountId],
      ['requestedAt', (row) => row.requestedAt],
      ['status', (row) => row.status],
      ['amountReceived', (row) => payoutValue(row)],
      ['amountListedByFirm', (row) => row.listedAmount],
      ['traderSharePercent', (row) => Math.round(row.traderShare * 1000) / 10],
      ['note', (row) => row.note ?? null],
    ]),
    table(TABS.trades, dataset.trades, [
      ['tradeId', (row) => row.id],
      ['firm', (row) => row.firm],
      ['accountId', (row) => row.accountId],
      ['symbol', (row) => row.symbol],
      ['side', (row) => row.side],
      ['quantity', (row) => row.quantity],
      ['openedAt', (row) => row.openedAt],
      ['closedAt', (row) => row.closedAt],
      ['profitOrLoss', (row) => row.pnl],
      ['openPrice', (row) => row.openPrice],
      ['closePrice', (row) => row.closePrice],
      ['stopLossPrice', (row) => row.stopLoss],
      ['takeProfitPrice', (row) => row.takeProfit],
    ]),
  ];
}

const json = (value: unknown) => JSON.stringify(value);

/** The tabs a restore reads: everything exactly as the extension holds it. */
function restorable(backup: Backup): Sheet[] {
  return [
    {
      name: BACKUP_TABS.info,
      rows: [
        ['key', 'value'],
        ['version', backup.version],
        ['exportedAt', backup.exportedAt],
        ['profile', json(backup.profile)],
      ],
    },
    table(BACKUP_TABS.records, backup.records, [
      ['firm', (row) => row.firm],
      ['kind', (row) => row.kind],
      ['externalId', (row) => row.externalId],
      ['firstSeenAt', (row) => row.firstSeenAt],
      ['updatedAt', (row) => row.updatedAt],
      ['lastSeenAt', (row) => row.lastSeenAt],
      ['data', (row) => json(row.data)],
    ]),
    table(BACKUP_TABS.settled, backup.settled, [
      ['firm', (row) => row.firm],
      ['accountId', (row) => row.accountId],
    ]),
    table(BACKUP_TABS.corrections, backup.corrections, [['correction', json]]),
    table(BACKUP_TABS.connections, backup.connections, [['connection', json]]),
  ];
}

export function backupSheets(backup: Backup, dataset: Dataset): Sheet[] {
  return [{ name: TABS.readMe, rows: README.map((line) => [line]) }, ...readable(dataset), ...restorable(backup)];
}

const parse = (cell: Cell | undefined): unknown => JSON.parse(String(cell ?? 'null'));

/** A backup read back from its tabs, or `null` for a file that is not one of ours or has been damaged. */
export function readBackupSheets(sheets: readonly Sheet[]): Backup | null {
  const rowsOf = (name: string) => sheets.find((sheet) => sheet.name === name)?.rows.slice(1) ?? [];
  try {
    const info = new Map(rowsOf(BACKUP_TABS.info).map(([key, value]) => [String(key), value]));
    return backupSchema.parse({
      version: info.get('version'),
      exportedAt: info.get('exportedAt'),
      profile: parse(info.get('profile')),
      records: rowsOf(BACKUP_TABS.records).map(
        ([firm, kind, externalId, firstSeenAt, updatedAt, lastSeenAt, data]) => ({
          firm,
          kind,
          // A reader may hand back a number for an id made only of digits.
          externalId: String(externalId),
          firstSeenAt,
          updatedAt,
          lastSeenAt,
          data: parse(data),
        }),
      ),
      settled: rowsOf(BACKUP_TABS.settled).map(([firm, accountId]) => ({ firm, accountId: String(accountId) })),
      corrections: rowsOf(BACKUP_TABS.corrections).map(([correction]) => parse(correction)),
      connections: rowsOf(BACKUP_TABS.connections).map(([connection]) => parse(connection)),
    }) as Backup;
  } catch {
    return null;
  }
}
