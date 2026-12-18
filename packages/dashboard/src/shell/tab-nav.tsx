import { cn } from '@onlyroi/ui';
import { COPY } from '../copy';
import { formatRoute, SECTION_TABS, type Route, type TabId } from '../state/route';
import { TabLink } from './tab-link';
import { useMarker } from './use-marker';

interface TabNavProps {
  route: Route;
  className?: string;
}

export function TabNav({ route, className }: TabNavProps) {
  const [list, marker] = useMarker(route.tab);
  const link = (tab: TabId, iconOnly = false) => (
    <TabLink
      tab={tab}
      label={COPY.tabs[tab]}
      href={formatRoute({ ...route, tab })}
      current={tab === route.tab}
      iconOnly={iconOnly}
    />
  );
  return (
    <nav
      aria-label={COPY.tabsLabel}
      className={cn('max-w-full overflow-x-auto rounded-lg bg-white/[0.04] p-1', className)}
    >
      <ul ref={list} className="relative flex items-center gap-1">
        {marker ? (
          <li
            aria-hidden="true"
            style={{ left: marker.left, width: marker.width }}
            className="absolute inset-y-0 rounded-md bg-white/10 shadow-[0_1px_2px_rgb(0_0_0/0.4)] transition-[left,width] duration-300 ease-out motion-reduce:transition-none"
          />
        ) : null}
        {SECTION_TABS.map((tab) => (
          <li key={tab}>{link(tab)}</li>
        ))}
        <li className="ml-1 border-l border-line pl-2">{link('settings', true)}</li>
      </ul>
    </nav>
  );
}
