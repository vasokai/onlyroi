import { useLayoutEffect, useRef } from 'react';
import { scrollParent } from './scroll-parent';

/** Puts whatever scrolls the element back at its top each time `key` changes, so a new page starts at its start. */
export function useTopOnChange<T extends HTMLElement>(key: string) {
  const ref = useRef<T>(null);
  const shown = useRef(key);
  useLayoutEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    if (ref.current) scrollParent(ref.current).scrollTop = 0;
  }, [key]);
  return ref;
}
