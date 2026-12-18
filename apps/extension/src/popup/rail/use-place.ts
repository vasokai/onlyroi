import { useRoute } from '@onlyroi/dashboard';
import type { Place } from './places';

/** The page showing is the dashboard's own, kept in the address, so a reload comes back to it. */
export function usePlace(): [Place, (place: Place) => void] {
  const [route, setRoute] = useRoute();
  return [route.tab, (place) => setRoute({ tab: place })];
}
