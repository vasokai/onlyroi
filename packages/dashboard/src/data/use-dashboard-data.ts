import { useSyncExternalStore } from 'react';
import { storeFor, type DashboardState } from './dashboard-store';
import type { DashboardSource } from './types';

export type { DashboardState };

export function useDashboardData(source: DashboardSource): DashboardState {
  const store = storeFor(source);
  return useSyncExternalStore(store.subscribe, store.get);
}
