import type { MouseEvent } from 'react';
import { Link, type LinkProps } from 'wouter';
import { saveScrollPosition } from '../lib/transitions';

export type AppLinkProps = LinkProps & {
  /**
   * Declares the navigation direction for later motion phases.
   * Phase 2a only records the scroll position; `auto` uses navKindFor.
   */
  navKind?: 'forward' | 'back' | 'lateral' | 'auto';
};

/**
 * Thin wouter `Link` wrapper for internal navigation.
 * On a plain left click it snapshots the current scroll position before wouter
 * navigates. It deliberately does not preventDefault or animate yet.
 */
export function AppLink({ navKind = 'auto', onClick, ...props }: AppLinkProps) {
  void navKind;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);

    // Another handler (or wouter) already took over.
    if (event.defaultPrevented) return;

    // Only plain left clicks: no modifiers, no middle/right button.
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    ) {
      return;
    }

    // Leave new-tab/window and download links to the browser.
    const anchor = event.currentTarget;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    saveScrollPosition(window.location.pathname + window.location.search);
  };

  return <Link {...props} onClick={handleClick} />;
}
