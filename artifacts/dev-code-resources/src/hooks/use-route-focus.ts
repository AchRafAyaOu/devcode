import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'wouter';

const FOCUS_TARGETS = ['#route-content h1', '#route-content', '#main'];

function focusRouteContent(): void {
  let target: HTMLElement | null = null;

  for (const selector of FOCUS_TARGETS) {
    target = document.querySelector<HTMLElement>(selector);
    if (target) break;
  }

  if (!target) return;

  if (!target.hasAttribute('tabindex')) {
    target.setAttribute('tabindex', '-1');
  }

  target.focus({ preventScroll: true });
}

/**
 * Moves keyboard/screen-reader focus to the new route's heading after a
 * navigation. The initial mount is skipped so deep links do not steal focus.
 * Focus management is accessibility, so reduced motion never disables it.
 */
export function useRouteFocus(): void {
  const [location] = useLocation();
  const isFirstMount = useRef(true);

  useLayoutEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    const frame = window.requestAnimationFrame(focusRouteContent);
    return () => window.cancelAnimationFrame(frame);
  }, [location]);
}
