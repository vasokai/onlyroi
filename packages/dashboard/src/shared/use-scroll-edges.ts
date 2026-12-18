import { useCallback, useEffect, useRef, useState } from 'react';

export interface ScrollEdges {
  above: boolean;
  below: boolean;
}

/** Whether a scrolling box hides rows above or below; `size` re-measures when its content changes. */
export function useScrollEdges<T extends HTMLElement>(size: number) {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState<ScrollEdges>({ above: false, below: false });
  const measure = useCallback(() => {
    const box = ref.current;
    if (!box) return;
    // 1px of slack: zoomed pages report fractional scroll positions that never reach an end exactly.
    const above = box.scrollTop > 1;
    const below = box.scrollTop + box.clientHeight < box.scrollHeight - 1;
    setEdges((last) => (last.above === above && last.below === below ? last : { above, below }));
  }, []);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    box.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener('scroll', measure);
    };
  }, [measure, size]);
  return { ref, ...edges };
}
