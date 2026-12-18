import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { TabId } from '../state/route';

/** The box of the link of the page showing, inside its list. A row uses its left and width, a column its top and height. */
export interface Marker {
  left: number;
  width: number;
  top: number;
  height: number;
}

/** Where the highlight sits: under the link of the page showing, followed as the links change size. */
export function useMarker(current: TabId | null): [RefObject<HTMLUListElement | null>, Marker | null] {
  const list = useRef<HTMLUListElement>(null);
  const [marker, setMarker] = useState<Marker | null>(null);

  useLayoutEffect(() => {
    const row = list.current;
    if (!row) return;
    const measure = () => {
      const link = row.querySelector<HTMLElement>('[aria-current="page"]');
      const next =
        link && link.offsetWidth > 0
          ? { left: link.offsetLeft, width: link.offsetWidth, top: link.offsetTop, height: link.offsetHeight }
          : null;
      setMarker((shown) => (JSON.stringify(shown) === JSON.stringify(next) ? shown : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const item of row.children) observer.observe(item);
    return () => observer.disconnect();
  }, [current]);

  return [list, marker];
}
