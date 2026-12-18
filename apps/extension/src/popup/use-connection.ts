import type { FirmConnection } from '@onlyroi/store';
import { useCallback, useEffect, useState } from 'react';
import { onDataChanged } from '../data/change-channel';
import { store } from '../data/store';

/** `undefined` while loading, `null` when the account could not be reached. */
export function useConnection(firm: string): [FirmConnection | null | undefined, () => Promise<void>] {
  const [connection, setConnection] = useState<FirmConnection | null>();
  const refresh = useCallback(
    () =>
      store.getConnection(firm).then(setConnection, () => {
        setConnection(null);
      }),
    [firm],
  );
  useEffect(() => {
    void refresh();
    return onDataChanged(() => void refresh());
  }, [refresh]);
  return [connection, refresh];
}
