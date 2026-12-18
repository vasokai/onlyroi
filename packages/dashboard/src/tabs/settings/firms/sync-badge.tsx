import { Badge, type BadgeTone } from '@onlyroi/ui';
import { COPY } from '../../../copy';
import type { FirmSyncState } from '../../../data/types';

const TONES: Record<FirmSyncState, BadgeTone> = {
  never: 'neutral',
  success: 'gain',
  'needs-login': 'accent',
  'importer-broken': 'loss',
  failed: 'loss',
  'other-login': 'accent',
};

export function SyncBadge({ state, syncing }: { state: FirmSyncState; syncing: boolean }) {
  if (syncing) {
    return (
      <Badge>
        <span className="shimmer-text">{COPY.settings.firms.syncingNow}</span>
      </Badge>
    );
  }
  return <Badge tone={TONES[state]}>{COPY.settings.firms.states[state]}</Badge>;
}
