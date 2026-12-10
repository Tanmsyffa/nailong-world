import { useEffect, type RefObject } from 'react';

/**
 * Moves keyboard focus into a newly opened dialog/drawer and restores focus
 * back to the previously focused trigger element when it closes (R-32, User Flow §3).
 */
export function useDialogFocus(containerRef: RefObject<HTMLElement | null>, active = true) {
  useEffect(() => {
    if (!active) return;
    const prevFocused =
      typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const el = containerRef.current;
    if (el) {
      el.focus({ preventScroll: true });
    }

    return () => {
      if (prevFocused && prevFocused.isConnected) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [containerRef, active]);
}
