import { useEffect, useRef, useState } from 'react';
import { toneOf } from './tone';

type Tone = ReturnType<typeof toneOf>;

// NumberFlow's sign and currency symbol never take a new inherited colour, so on a change of tone it is
// rebuilt at the old amount in the new colour and rolls to the new one on the next frame.
export function useRolledValue(value: number): { tone: Tone; shown: number } {
  const [rolled, setRolled] = useState({ tone: toneOf(value), shown: value });
  const last = useRef(rolled);
  last.current = rolled;

  useEffect(() => {
    const tone = toneOf(value);
    if (tone === last.current.tone) return setRolled({ tone, shown: value });
    setRolled({ tone, shown: last.current.shown });
    const frame = requestAnimationFrame(() => setRolled({ tone, shown: value }));
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return rolled;
}
