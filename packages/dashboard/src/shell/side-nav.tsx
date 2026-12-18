import { cn, LogoMark } from '@onlyroi/ui';
import { COPY } from '../copy';
import { formatRoute, SECTION_TABS, type TabId } from '../state/route';
import { useRoute } from '../state/use-route';
import { SideLink } from './side-link';
import { useMarker } from './use-marker';

interface SideNavProps {
  /** Which page is marked as open; the address decides unless the host says otherwise. `null` marks none. */
  current?: TabId | null;
  /** Told of a page being chosen, for a host that has something of its own to close first. */
  onSelect?(tab: TabId): void;
  className?: string;
}

// Lit from above like the profile frame: a green rim that fades to nothing down the sides.
const RIM =
  'rounded-2xl bg-[radial-gradient(120%_55%_at_50%_0%,#c9ffe1_0%,var(--color-accent)_22%,#0a5c33_55%,transparent_100%)] p-px';

/** The pages as a bar of icons floating down the left edge, in view however far the page is scrolled. */
export function SideNav({ current, onSelect, className }: SideNavProps) {
  const [route] = useRoute();
  const open = current === undefined ? route.tab : current;
  const [list, marker] = useMarker(open);
  const link = (tab: TabId) => (
    <SideLink
      tab={tab}
      label={COPY.tabs[tab]}
      href={formatRoute({ ...route, tab })}
      current={tab === open}
      onSelect={onSelect}
    />
  );
  return (
    // Inset from the window on every side, so it reads as a bar of its own and not as the window's edge.
    <nav
      aria-label={COPY.tabsLabel}
      className={cn('sticky top-3 my-3 ml-3 flex h-[calc(100dvh-2.5rem)] flex-none flex-col', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 -top-2 h-16 rounded-full bg-accent/40 blur-2xl"
      />
      <div className={cn(RIM, 'relative flex flex-1 flex-col')}>
        {/* 15px = the rim's 16px corner less its 1px width, so the two curves stay parallel. */}
        <div className="flex flex-1 flex-col items-center gap-4 rounded-[15px] bg-ground p-2">
          <LogoMark className="mt-1" />
          <ul ref={list} className="relative flex flex-1 flex-col gap-1.5">
            {marker ? (
              <li
                aria-hidden="true"
                style={{ top: marker.top, height: marker.height }}
                className="absolute inset-x-0 rounded-xl bg-accent shadow-[0_0_18px_rgb(7_232_138/0.35)] transition-[top,height] duration-300 ease-out motion-reduce:transition-none"
              />
            ) : null}
            {SECTION_TABS.map((tab) => (
              <li key={tab}>{link(tab)}</li>
            ))}
            {/* Settings stands apart from the pages, at the foot. */}
            <li className="mt-auto">{link('settings')}</li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
