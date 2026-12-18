import type { FirmStatus } from '../../../data/types';

/** A firm on its first sync has no connection yet, and is listed as connected from the moment the sync starts. */
export function firmLists(firms: readonly FirmStatus[]) {
  const listed = (firm: FirmStatus) => firm.syncState !== 'never' || firm.syncing;
  return { connected: firms.filter(listed), available: firms.filter((firm) => !listed(firm)) };
}
