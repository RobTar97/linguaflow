import { useCallback, useRef, type PointerEvent } from "react";

/**
 * Swipe left for the next card and right for the one before. Spread the result
 * on an element with `touch-action: pan-y`, so vertical scrolling keeps working.
 * Every swipe needs a visible button that does the same.
 */
export function useSwipe(onNext?: () => void, onBack?: () => void) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);

  // Chrome treats a quick flick as a fling and then ignores the next tap, so the
  // browser must not see sideways movement. React's own listener is passive and can't
  // stop it.
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    function claim(event: TouchEvent) {
      const from = start.current;
      const touch = event.touches[0];
      if (!from || !touch || !event.cancelable) return;
      if (Math.abs(touch.clientX - from.x) > Math.abs(touch.clientY - from.y)) event.preventDefault();
    }
    element.addEventListener("touchmove", claim, { passive: false });
    return () => element.removeEventListener("touchmove", claim);
  }, []);

  function settle(element: HTMLElement) {
    start.current = null;
    element.style.translate = "";
  }

  return {
    ref,
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const from = start.current;
      if (from?.id !== event.pointerId) return;
      const x = event.clientX - from.x;
      if (Math.abs(x) < 10) return;
      // The card follows the finger, and resists when there is nothing on that side.
      event.currentTarget.style.translate = `${x * ((x < 0 ? onNext : onBack) ? 0.5 : 0.12)}px`;
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const from = start.current;
      if (from?.id !== event.pointerId) return;
      settle(event.currentTarget);
      const x = event.clientX - from.x;
      const y = event.clientY - from.y;
      if (Math.abs(x) < 56 || Math.abs(x) < Math.abs(y) * 1.5) return;
      (x < 0 ? onNext : onBack)?.();
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) { settle(event.currentTarget); },
  };
}
