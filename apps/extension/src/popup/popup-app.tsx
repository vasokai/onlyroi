import { useState } from 'react';
import { DockedPanel } from './docked-panel';
import { type Place } from './rail/places';
import { usePlace } from './rail/use-place';
import { useActiveFirm } from './use-active-firm';

type Screen = 'home' | 'connect';

export function PopupApp() {
  const active = useActiveFirm();
  const [screen, setScreen] = useState<Screen>('home');
  const [place, setPlace] = usePlace();

  const goTo = (next: Place) => {
    setScreen('home');
    setPlace(next);
  };
  return (
    <DockedPanel
      firm={active.status === 'found' ? active : null}
      place={screen === 'connect' ? null : place}
      onSelect={goTo}
      connecting={screen === 'connect'}
      onConnect={() => setScreen('connect')}
      onBack={() => setScreen('home')}
    />
  );
}
