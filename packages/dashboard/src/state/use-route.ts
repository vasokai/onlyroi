import { useCallback, useSyncExternalStore } from 'react';
import { formatRoute, parseRoute, type Route } from './route';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const hash = () => window.location.hash;

export function useRoute(): [Route, (change: Partial<Route>) => void] {
  const current = useSyncExternalStore(subscribe, hash);
  const route = parseRoute(current);
  const update = useCallback((change: Partial<Route>) => {
    window.location.hash = formatRoute({ ...parseRoute(window.location.hash), ...change });
  }, []);
  return [route, update];
}
