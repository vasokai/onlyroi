import { heldData } from './held-data';
import type { DashboardData, DashboardSource } from './types';

export type DashboardState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: DashboardData };

interface DashboardStore {
  get(): DashboardState;
  subscribe(listener: () => void): () => void;
}

function createStore(source: DashboardSource): DashboardStore {
  let state: DashboardState = { status: 'loading' };
  let latest = 0;
  let stopSource: (() => void) | null = null;
  const listeners = new Set<() => void>();

  async function refresh() {
    const run = (latest += 1);
    let next: DashboardState;
    try {
      const loaded = await source.load();
      next = { status: 'ready', data: heldData(state.status === 'ready' ? state.data : null, loaded) };
    } catch {
      next = { status: 'error' };
    }
    // A slower earlier read must not overwrite a newer one.
    if (run !== latest) return;
    state = next;
    for (const listener of listeners) listener();
  }

  return {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) {
        void refresh();
        stopSource = source.subscribe(() => void refresh());
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size > 0) return;
        stopSource?.();
        stopSource = null;
      };
    },
  };
}

const stores = new WeakMap<DashboardSource, DashboardStore>();

/** One read of a source however many parts of the page show it, so they can never disagree. */
export function storeFor(source: DashboardSource): DashboardStore {
  const known = stores.get(source);
  if (known) return known;
  const store = createStore(source);
  stores.set(source, store);
  return store;
}
