import { TAB_LABELS } from '@onlyroi/dashboard';
import { Fragment, type ReactNode } from 'react';
import { POPUP_COPY } from '../copy';
import { PLACES, type Place } from './places';
import { RailButton } from './rail-button';

interface RailProps {
  current: Place | null;
  onSelect(place: Place): void;
  /** What stands raised in the middle of the bar. */
  center?: ReactNode;
}

// With settings there are eight places, so the middle of the row falls after the fourth.
const BEFORE_CENTER = 4;

/** The bar along the foot of a narrow panel; a wide one lists its pages in the sidebar. */
export function Rail({ current, onSelect, center }: RailProps) {
  return (
    <nav
      aria-label={POPUP_COPY.rail.label}
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-1 border-t border-line bg-ground/90 px-3 py-2 backdrop-blur sm:hidden"
    >
      {[...PLACES, 'settings' as const].map((place, index) => (
        <Fragment key={place}>
          {index === BEFORE_CENTER ? center : null}
          <RailButton place={place} label={TAB_LABELS[place]} current={place === current} onSelect={onSelect} />
        </Fragment>
      ))}
    </nav>
  );
}
