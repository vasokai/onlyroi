import type { FirmSyncState } from '@onlyroi/dashboard';
import { SYNC_REFUSALS, type FirmConnection } from '@onlyroi/store';

type Ending = Pick<FirmConnection, 'lastOutcome' | 'lastSyncedAt'>;

const refused = (outcome: Ending['lastOutcome']) => SYNC_REFUSALS.some((refusal) => refusal === outcome);

/**
 * How a firm stands for the user. A sync refused before any was ever saved linked nothing, so the firm is
 * not theirs and reads as never synced; one refused after that keeps the firm, with the refusal as its state.
 */
export function firmSyncState(connection: Ending | undefined): FirmSyncState {
  if (!connection?.lastOutcome) return 'never';
  if (connection.lastSyncedAt === null && refused(connection.lastOutcome)) return 'never';
  return connection.lastOutcome;
}
