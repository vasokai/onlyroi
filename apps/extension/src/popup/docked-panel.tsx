import { SideNav } from '@onlyroi/dashboard';
import { Button } from '@onlyroi/ui';
import { lazy, Suspense } from 'react';
import { PopupFrame } from './components/popup-frame';
import { ConnectView } from './connect/connect-view';
import { POPUP_COPY } from './copy';
import { DockedHome } from './dashboard/docked-home';
import { HOME, type Place } from './rail/places';
import { Rail } from './rail/rail';
import { CenterSync } from './sync/center-sync';
import { HeaderSync } from './sync/header-sync';
import { StoppedNotice } from './sync/stopped-notice';
import { SyncIndicator } from './sync/sync-indicator';
import { SyncNotice } from './sync/sync-notice';
import type { SyncTarget } from './sync/sync-target';

// It reads the same data as the dashboard, so it travels in the dashboard's chunk and not the panel's own.
const PanelGapNotice = lazy(() => import('./dashboard/panel-gap-notice'));

interface DockedPanelProps {
  /** The supported firm whose page the tab is on, if any. */
  firm: SyncTarget | null;
  /** The page showing; `null` while the list of firms to connect is open over it. */
  place: Place | null;
  onSelect(place: Place): void;
  connecting: boolean;
  onConnect(): void;
  onBack(): void;
}

/** The panel beside the page: its pages down the side or along the foot, and the sync for the firm on screen. */
export function DockedPanel({ firm, place, onSelect, connecting, onConnect, onBack }: DockedPanelProps) {
  return (
    <PopupFrame
      rail={
        <>
          <Rail current={place} onSelect={onSelect} center={firm ? <CenterSync {...firm} /> : undefined} />
          <SideNav current={place} onSelect={onSelect} className="max-sm:hidden" />
        </>
      }
      action={
        <>
          <SyncIndicator />
          <Suspense fallback={null}>
            <PanelGapNotice />
          </Suspense>
          {firm ? (
            // In the header only where the bar along the bottom, which carries it otherwise, is not shown.
            <span className="hidden sm:contents">
              <HeaderSync {...firm} />
            </span>
          ) : null}
          {connecting ? null : (
            <Button size="sm" variant={firm ? 'secondary' : 'primary'} onClick={onConnect}>
              {POPUP_COPY.connect.button}
            </Button>
          )}
        </>
      }
    >
      <StoppedNotice />
      {firm ? <SyncNotice {...firm} /> : null}
      {connecting ? <ConnectView onBack={onBack} /> : <DockedHome firm={firm} onConnect={onConnect} />}
    </PopupFrame>
  );
}
