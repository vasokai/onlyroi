import { Logo, NotchShell, TooltipProvider } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { GapNotice } from '../gaps/gap-notice';
import type { DashboardSource } from '../data/types';
import { DashboardView } from './dashboard-view';
import { SideNav } from './side-nav';

interface DashboardAppProps {
  source: DashboardSource;
  /** What to show before anything is synced, in place of the plain notice. */
  empty?: ReactNode;
  /** The host's page of firms to connect, shown in place of the results until `onBack` is called. */
  connect?: (onBack: () => void) => ReactNode;
  /** How any sync under way is getting on, shown beside the firm actions. */
  syncStatus?: ReactNode;
  /** What the host has to say about syncs that ended badly, above the page. */
  notices?: ReactNode;
}

export function DashboardApp({ source, empty, connect, syncStatus, notices }: DashboardAppProps) {
  return (
    <NotchShell
      notch={
        <h1 className="flex items-center">
          <Logo className="text-[15px]" />
        </h1>
      }
      className="flex text-ink"
    >
      <TooltipProvider>
        <SideNav className="max-sm:hidden" />
      </TooltipProvider>
      <main className="mx-auto w-full max-w-7xl min-w-0 px-4 py-6 md:px-8">
        <DashboardView
          source={source}
          brand={<GapNotice source={source} />}
          empty={empty}
          connect={connect}
          syncStatus={syncStatus}
          notices={notices}
        />
      </main>
    </NotchShell>
  );
}
