import type { Correction } from '@onlyroi/core';
import type { DBSchema } from 'idb';
import type { FirmConnection, StoredRecord } from '../types';

export const DATABASE_NAME = 'trading-roi';
export const DATABASE_VERSION = 2;

export interface TradingRoiSchema extends DBSchema {
  records: { key: [string, string, string]; value: StoredRecord; indexes: { firm: string } };
  settled: { key: [string, string]; value: { firm: string; accountId: string }; indexes: { firm: string } };
  connections: { key: string; value: FirmConnection };
  corrections: { key: [string, string]; value: Correction };
  /** Version 1 only: its rows become `challenge.fee` corrections on upgrade. */
  feeOverrides: { key: string; value: { challengeId: string; fee: number } };
}
