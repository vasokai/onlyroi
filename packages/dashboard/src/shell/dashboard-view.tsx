import { Notice, TooltipProvider } from '@onlyroi/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { COPY } from '../copy';
import { SourceProvider } from '../data/source-context';
import type { DashboardSource } from '../data/types';
import { useDashboardData } from '../data/use-dashboard-data';
import { ProfileProvider } from '../profile/profile-context';
import { FirmNamesProvider } from '../shared/firm-names';
import { nothingSynced } from '../shared/nothing-synced';
import { useTopOnChange } from '../shared/use-top-on-change';
import type { TabId } from '../state/route';
import { useRoute } from '../state/use-route';
import { FilterBar } from './filter-bar';
import { FirmActions } from './firm-actions';
import { DashboardSkeleton } from './loading/dashboard-skeleton';
import { TabNav } from './tab-nav';
import { TabView } from './tab-view';

const UNFILTERED: readonly TabId[] = ['settings'];

interface DashboardViewProps {
  source: DashboardSource;
  /** What sits opposite the filters, if the host has not already shown its name. */
  brand?: ReactNode;
  /** Set when the host lists the pages itself, at every width. */
  hostMenu?: boolean;
  /** What to show before anything is synced, in place of the plain notice. */
  empty?: ReactNode;
  /** The host's page of firms to connect, shown in place of the results until `onBack` is called. */
  connect?: (onBack: () => void) => ReactNode;
  /** How any sync under way is getting on, shown beside the firm actions. */
  syncStatus?: ReactNode;
  /** What the host has to say about syncs that ended badly, above the page. */
  notices?: ReactNode;
}

export function DashboardView({
  source,
  brand,
  hostMenu = false,
  empty,
  connect,
  syncStatus,
  notices,
}: DashboardViewProps) {
  const [connecting, setConnecting] = useState(false);
  const state = useDashboardData(source);
  const [route, setRoute] = useRoute();
  const page = useTopOnChange<HTMLDivElement>(route.tab);
  // Choosing a page from the menu leaves the list of firms.
  useEffect(() => setConnecting(false), [route.tab]);
  const connectPage = connecting && connect ? connect(() => setConnecting(false)) : null;
  const filters =
    // The filters narrow the user's own results, which settings does not show and which a browser with nothing
    // synced does not have.
    state.status === 'ready' &&
    !connectPage &&
    !UNFILTERED.includes(route.tab) &&
    !nothingSynced(state.data.dataset) ? (
      <FilterBar route={route} firms={state.data.firms} onChange={setRoute} />
    ) : null;

  return (
    <SourceProvider source={source}>
      <TooltipProvider>
        <div ref={page} className="flex flex-col gap-5">
          {brand ? <header className="flex items-center">{brand}</header> : null}
          {/* Below the width of the sidebar the pages are a row here, unless the host lists them itself. */}
          {hostMenu ? null : <TabNav route={route} className="sm:hidden" />}
          {/* A host with its own menu carries its own way to connect a firm. */}
          {state.status === 'ready' && !connectPage && !hostMenu && route.tab !== 'settings' ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              {filters ?? <span />}
              <FirmActions
                connected={state.data.firms.some((firm) => firm.syncState !== 'never')}
                status={syncStatus}
                onConnect={connect ? () => setConnecting(true) : undefined}
              />
            </div>
          ) : (
            filters
          )}
          {notices}
          {connectPage}
          <div hidden={connectPage !== null}>
            {state.status === 'loading' ? (
              <DashboardSkeleton tab={route.tab} filtered={!UNFILTERED.includes(route.tab)} />
            ) : null}
            {state.status === 'error' ? <Notice tone="error">{COPY.loadError}</Notice> : null}
            {state.status === 'ready' ? (
              <ProfileProvider profile={state.data.profile}>
                <FirmNamesProvider firms={state.data.firms}>
                  <div className="flex flex-col gap-4">
                    {state.data.brokenFirms.length > 0 ? (
                      <Notice tone="warning">
                        {COPY.broken(
                          state.data.firms
                            .filter((firm) => state.data.brokenFirms.includes(firm.slug))
                            .map((firm) => firm.name)
                            .join(', '),
                        )}
                      </Notice>
                    ) : null}
                    <TabView route={route} data={state.data} empty={empty} />
                  </div>
                </FirmNamesProvider>
              </ProfileProvider>
            ) : null}
          </div>
        </div>
      </TooltipProvider>
    </SourceProvider>
  );
}
