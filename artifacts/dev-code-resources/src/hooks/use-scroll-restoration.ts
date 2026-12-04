import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import {
  readScrollPosition,
  saveScrollPosition,
} from '../lib/transitions';

const currentPath = () =>
  window.location.pathname + window.location.search;

/**
 * Owns history scroll restoration for the React app.
 * - PUSH/REPLACE navigations start at the top.
 * - POP navigations restore the saved offset for the destination.
 * - The offset of the route being left is saved first.
 * Scroll corrections use `useLayoutEffect` so they happen before paint, and
 * never request smooth scrolling.
 */
export function useScrollRestoration(): void {
  const [location] = useLocation();
  const previousPath = useRef<string | null>(null);
  const nextNavigationIsPop = useRef(false);

  // The popstate listener is added in a layout effect, before wouter's
  // passive subscription, so the flag is set before React renders the route.
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const onPopState = () => {
      nextNavigationIsPop.current = true;
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    const path = currentPath();
    const previous = previousPath.current;

    // Remember where the route we are leaving was scrolled to.
    if (previous !== null && previous !== path) {
      saveScrollPosition(previous);
    }

    // Initial mount: deep links keep the browser's current position.
    if (previous === null) {
      previousPath.current = path;
      nextNavigationIsPop.current = false;
      return;
    }

    if (previous !== path) {
      const y = nextNavigationIsPop.current ? readScrollPosition(path) ?? 0 : 0;
      window.scrollTo({ top: y, left: 0, behavior: 'auto' });
    }

    previousPath.current = path;
    nextNavigationIsPop.current = false;
  }, [location]);
}
