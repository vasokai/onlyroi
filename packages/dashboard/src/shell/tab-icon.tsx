import type { TabId } from '../state/route';
import { TAB_ICON_PATHS } from './tab-icon-paths';

export function TabIcon({ tab }: { tab: TabId }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[18px] flex-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={TAB_ICON_PATHS[tab]} />
    </svg>
  );
}
