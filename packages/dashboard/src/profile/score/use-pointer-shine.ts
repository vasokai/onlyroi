import { useCallback, useRef, type PointerEvent } from 'react';

/** Moves a score's shine under the pointer by writing to its style directly, so nothing re-renders. */
export function usePointerShine<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const onPointerMove = useCallback((event: PointerEvent) => {
    const element = ref.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    element.dataset.active = '';
    element.style.setProperty('--score-mx', `${((event.clientX - box.left) / box.width) * 100}%`);
    element.style.setProperty('--score-my', `${((event.clientY - box.top) / box.height) * 100}%`);
  }, []);
  const onPointerLeave = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    delete element.dataset.active;
    element.style.removeProperty('--score-mx');
    element.style.removeProperty('--score-my');
  }, []);
  return { ref, onPointerMove, onPointerLeave };
}
