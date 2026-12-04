// Transition helpers shared by navigation, scroll and focus behaviour.
// Phase 2a: infrastructure only — no visible motion is enabled here.

export type NavKind = 'forward' | 'back' | 'lateral';

const SCROLL_KEY = 'dcr-scroll';

const PEER_ROUTES = new Set([
  '/learn',
  '/paths',
  '/projects',
  '/docs',
  '/references',
  '/about',
  '/contact',
]);

/** True when the user asked the OS/browser to reduce motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** True when the browser exposes the View Transitions API. */
export function supportsViewTransitions(): boolean {
  return (
    typeof document !== 'undefined' &&
    typeof (document as Document & { startViewTransition?: unknown })
      .startViewTransition === 'function'
  );
}

function normalisePath(path: string): string {
  const pathname = (path.split(/[?#]/, 1)[0] || '/').replace(/\/+$/, '');
  return pathname === '' ? '/' : pathname;
}

/**
 * Rank table from the transition plan §4.1.
 * Higher rank wins the forward direction; equal ranks are lateral.
 */
function routeRank(path: string): number {
  const pathname = normalisePath(path);
  if (pathname === '/') return 0;
  if (pathname.startsWith('/lesson/')) return 2;
  if (PEER_ROUTES.has(pathname)) return 1;
  // Unknown routes behave like peers (lateral) rather than inventing depth.
  return 1;
}

/**
 * Classify a navigation so later phases can pick a direction.
 * An explicit lesson previous/next choice overrides the route ranks.
 */
export function navKindFor(
  from: string,
  to: string,
  opts?: { lessonDirection?: 'next' | 'prev' },
): NavKind {
  if (opts?.lessonDirection === 'next') return 'forward';
  if (opts?.lessonDirection === 'prev') return 'back';

  const fromRank = routeRank(from);
  const toRank = routeRank(to);
  if (toRank > fromRank) return 'forward';
  if (toRank < fromRank) return 'back';
  return 'lateral';
}

/**
 * Run a route update. Phase 2a keeps this synchronous so nothing animates yet.
 * Phase 2b will wrap `update` in `document.startViewTransition`.
 */
export function runViewTransition(
  update: () => void,
  kind: 'forward' | 'back' | 'lateral' | 'locale',
): Promise<void> {
  // Phase 2b: swap to startViewTransition when CSS motion is wired.
  void kind;
  update();
  return Promise.resolve();
}

function readScrollMap(): Record<string, number> {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

/** Persist the current scroll offset for `path`, preserving other entries. */
export function saveScrollPosition(path: string): void {
  try {
    if (typeof window === 'undefined') return;
    const map = readScrollMap();
    map[path] = window.scrollY;
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(map));
  } catch {
    // Storage may be disabled or full; navigation must never break for this.
  }
}

/** Read a previously saved offset for `path`, or null when none exists. */
export function readScrollPosition(path: string): number | null {
  try {
    const value = readScrollMap()[path];
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}
