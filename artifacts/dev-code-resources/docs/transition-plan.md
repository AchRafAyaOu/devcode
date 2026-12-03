# Page & Lesson Transition Plan

**Status:** Proposal — no production code changed in this task  
**Scope:** Navigation motion only (page, lesson, language, and navigation-adjacent micro-transitions)  
**App:** `artifacts/dev-code-resources` (React 19.1 + Vite 7 + wouter)  
**Static publisher:** `artifacts/dev-code-resources/static_site` (Python/Jinja)  
**Locales:** `en` (LTR), `fr` (LTR), `ar` (RTL)  
**Constraint:** Copyright/license notices (`© 2026 Achraf Ayaou`, `UNLICENSED`) remain untouched.

---

## 1. Summary

- **Today the site feels like a hard cut.** Routes swap instantly, lesson pages open at the previous scroll offset, Arabic flips direction after paint, and search/filter results appear with no visual continuity.
- **The target feeling is calm continuity.** Motion should explain *where the reader came from* and *where they are going*, finish in 120–200 ms for navigation, and never delay reading or hide content.
- **Highest-impact change 1:** use the native View Transitions API for React route and lesson navigation, with an instant fallback when unsupported or when reduced motion is requested.
- **Highest-impact change 2:** replace the current global smooth scrolling with intentional scroll and focus management — new pages start at the top, back navigation restores the list position, and keyboard focus lands on the new heading.
- **Highest-impact change 3:** make the language switch explicitly direction-aware, then share the same motion tokens, reduced-motion rules, and cross-document fallback with the Jinja site so both delivery targets behave alike.

---

## 2. Current state

### 2.1 Answers at a glance

| Question | Finding |
| --- | --- |
| Router library and version | **wouter** declared as `^3.3.5` in `package.json:74`; the workspace lock resolves **3.13.0**. The app uses `WouterRouter`, `Switch`, `Route`, `Link`, `useLocation`, `useRoute` (`src/App.tsx:2`, `:28`, `:148`). |
| View Transitions API already used? | **No.** No `document.startViewTransition`, no `@view-transition`, no `view-transition-name` anywhere in `src/` or `static_site/`. |
| Existing route/lesson animations? | **No route animations.** Only hover/state transitions and a Home-hero entrance animation: `.rise-in` (`src/index.css:351-352`), `.interactive` 180 ms (`src/index.css:345`), `.nav-link` color (`:337`), and button/card hover transforms (`:342`, `Card` classes in `App.tsx:48`). |
| How is `dir` applied? | **On `<html>`**. React sets it in a `useEffect` after the locale commit (`src/App.tsx:143`), so a saved Arabic locale can paint LTR first. Static applies it server-side in `base.html:2`. |
| Scroll handling on route change? | **None in React.** wouter updates history only; it does not scroll. The app also sets `html { scroll-behavior: smooth }` globally (`src/index.css:327`), so any future programmatic scroll would animate by default. Static pages reset to top on normal document load and rely on the browser for back/forward restoration. |
| Focus moved to heading on navigation? | **No.** `Meta` updates `document.title` and description (`App.tsx:22-25`), but focus stays wherever it was. |
| Does the Jinja site use JS for transitions? | **It uses JS for behavior, not motion.** `site.js` handles theme, language navigation, mobile menu, favorites/completion, filters, search, copy, and feedback (`static_site/static/site.js:1-198`). Navigation still performs full document loads. |
| CSS custom properties / design tokens? | **Yes for color/layout. No motion tokens.** React uses Tailwind v4 theme variables and `:root` custom properties (`src/index.css:8-220`). Static uses `--paper`, `--surface`, `--ink`, `--muted`, `--line`, etc. (`static_site/static/site.css:1-32`). |
| `prefers-reduced-motion` handling? | **None at app level.** The only occurrence is lesson content about reduced motion (`src/expanded-lessons.ts:553-563`), which is displayed text, not runtime behavior. |

### 2.2 Routing and page structure

- The React app is a small SPA in one file. Routes are declared in a single `Switch` (`src/App.tsx:148`): `/`, `/learn`, `/lesson/:slug`, `/paths`, `/projects`, `/docs`, `/references`, `/about`, `/contact`, plus a catch-all 404.
- `Header` uses `useLocation` and wouter `Link` for desktop and mobile navigation (`src/App.tsx:28-43`). The mobile panel is conditionally mounted with `{mobile && ...}` (`:43`), so it has no exit animation and no `aria-expanded` state in React. The static header already exposes `aria-expanded` (`base.html:55`) and a `hidden` panel (`base.html:58-71`).
- `LessonPage` reads `useRoute('/lesson/:slug')` (`src/App.tsx:75`), finds the lesson by slug (`:78`), and computes `neighbors=[lessons[index-1], lessons[index+1]]` (`:82`). The pager is rendered at `:99`.
- Important navigation-semantic detail: previous/next are **global array neighbors**, not category-scoped neighbors. `lessons` is sorted by category order (`src/content.ts:177-179`), so next/previous usually stays inside a category but crosses the boundary at the end of each category. This plan preserves that behavior; changing neighbor scope would be a navigation/content decision outside this task.
- The static site is a true multi-page site. Routes are generated in `build.py:414-468`; localized URLs are built by `locale_route()` (`build.py:218-221`) and output as `.../index.html` (`build.py:224-231`). Language links for the current route are generated per locale (`build.py:396-399`).

### 2.3 Motion today

- `html { scroll-behavior: smooth; }` is set globally in both targets (`src/index.css:327`, `static_site/static/site.css:35`).
- React has one entrance animation: `.rise-in` is a 450 ms opacity + `translateY(10px)` animation, applied only to the Home hero (`src/index.css:351-352`; used at `App.tsx:49`).
- `.interactive` transitions transform/background/border/opacity at 180 ms (`src/index.css:345`). Cards also use Tailwind hover transforms (e.g. `LessonCard` at `App.tsx:48`).
- Static has hover transitions on buttons, lesson cards, path cards, and project/help cards (`site.css:217`, `:299`, `:358`, `:477`). There is no page-level animation.
- The installed `framer-motion` package (`package.json:56`, catalog `^12.23.24`) is **not imported anywhere in `src/`**. It is available but unused; this plan does not use it.

### 2.4 Direction, locale, and first paint

- React stores the locale in `dcr-locale` and applies `document.documentElement.lang/dir` in a `useEffect` (`src/App.tsx:137`, `:143`). Because effects run after paint, an Arabic reload can briefly render LTR before flipping to RTL.
- The static site sets `lang` and `dir` correctly in the first HTML response (`base.html:2`). This is the behavior the React app should match.
- The language selector in React calls `onLocale` directly (`App.tsx:38`). The static selector is a `<select>` whose change handler writes `dcr-locale` and then performs `window.location.href = value` (`site.js:24-27`), i.e. a full document navigation to the localized URL.

### 2.5 Lesson structure and navigation-adjacent UI

- **No lesson accordion, expandable sections, or tabs exist** in either target. The React lesson is a sequence of `<section>` elements (`App.tsx:91-99`); the static lesson is the same (`lesson.html:24-73`).
- **No mobile lesson drawer exists.** The only mobile sidebar-like UI is the header navigation disclosure. T6 therefore applies to that disclosure, not to a lesson drawer.
- The static lesson has an “On this page” aside with anchor links to `#objective`, `#lesson`, `#example`, `#exercise`, and `#references` (`lesson.html:75-82`). The React aside renders the same labels as plain `<div>`s, not links (`App.tsx:100`). This is a behavioral parity gap worth closing as a navigation micro-transition (T10).
- Code examples are deliberately LTR: React uses `.code-box { direction: ltr; text-align: left; }` (`src/index.css:347`) and `<pre dir="ltr">` (`App.tsx:93`). Static uses the same CSS (`site.css:224-227`) and `<pre dir="ltr">` (`lesson.html:38`). Any transition must preserve this.

### 2.6 Static-site asset and template mechanics

- `base.html` loads `assets/site.css` then `assets/site.js` (`base.html:17-18`). There is no separate motion stylesheet.
- `build.py` copies `site.css` and `site.js` into the output `assets/` directory (`build.py:337-338`). Adding a shared motion stylesheet means adding one copy line and one `<link>` in `base.html`.
- Generated-link validation only checks local `href` targets and required files (`build.py:243-269`); adding CSS custom properties and a stylesheet does not affect link validation.
- The static search page is `/search` (`build.py:417`); the React app has no `/search` route and uses `/learn` with query state (`App.tsx:51-73`). T7 must cover both implementations without adding a React route.

### 2.7 Persistence and regression constraints

- localStorage keys in use: `dcr-locale`, `dcr-theme`, `dcr-favorites`, `dcr-completed`, and `dcr-feedback` (`App.tsx:133-146`; `site.js:17-25`, `:37-38`, `:191-193`).
- Favorites and completion are plain arrays of slugs and are rendered directly from state; any transition must not remount or clear them.
- There are no source copyright headers; the ownership notice lives in `README.md` and the workspace `LICENSE`/`package.json`. Do not touch them.
- `pnpm typecheck`, `pnpm build`, and `build:pages` must remain green. The plan avoids new runtime dependencies and new routes.

---

## 3. Transition inventory

| ID | From → To | Current behavior | Proposed behavior | Trigger | Files involved |
| --- | --- | --- | --- | --- | --- |
| **T1** | Any top-level view → any other top-level view (Home, Lessons, Paths, Projects, References, Help, Search results) | Instant swap; no route animation; scroll offset often retained because wouter does not reset it. | Lateral crossfade + 4 px rise for peer views; 16 px directional slide when route depth changes; 120–200 ms. | Header/footer nav, CTA links, programmatic navigation | `src/App.tsx`, new `src/lib/transitions.ts`, new `src/components/app-link.tsx`, `src/index.css` |
| **T2** | Lessons list → Lesson detail (opening) | Instant swap; detail opens at the list’s current scroll offset; no focus move. | Forward content slide (24 px) + fade; optional shared card→title morph in a later phase; scroll to top. | Lesson card title, “Read”, path/project/related lesson links | `App.tsx:48`, `:99`, `:109`, `:113`; `transitions.ts`; `index.css` |
| **T3** | Lesson detail → Lesson detail (Next / Previous) | Instant replacement; same scroll offset; no direction distinction; neighbors are global array neighbors. | Next = forward, Previous = back. Same category: horizontal 24 px; category boundary: 12 px vertical + fade. Scroll to top. | Pager links (`App.tsx:99`), related cards (`:98`) | `App.tsx:74-101`; `transitions.ts`; `index.css` |
| **T4** | Lesson detail → Lessons list (closing / back) | Instant replacement; scroll stays at detail offset or browser restores unpredictably; no focus return. | Back slide into the list; restore the saved list scroll position; return focus to the originating card. | Breadcrumb “Lessons” (`App.tsx:88`), browser Back, “Browse all lessons” aside link (`:100`) | `App.tsx:88`, `:100`; new scroll/focus hooks; `index.css` |
| **T5** | Language switch (en/fr → ar and reverse; en ↔ fr) | `dir` flips in a post-paint effect; entire layout reflows instantly; no animation; scroll is preserved. | Direction-aware crossfade + 12 px inline shift. `lang`/`dir` applied inside the transition callback. Same-direction en↔fr gets crossfade only. Preserve scroll and focus on the selector. | Language `<select>` change (`App.tsx:38`; `base.html:49-53`) | `App.tsx:38`, `:137-143`; `index.css`; static `base.html`, `site.js`, `site.css` |
| **T6** | Opening/closing mobile sidebar (header navigation disclosure) | React conditionally mounts the panel with no enter/exit animation and no `aria-expanded`; static toggles `hidden` instantly. No lesson drawer exists. | 160 ms height/opacity/4 px enter; 120 ms exit; Escape closes; focus returns to toggle. | Mobile menu button (`App.tsx:40`; `base.html:55`) | `App.tsx:40-43`; `index.css`; `site.js:29-35`; `site.css:524-534` |
| **T7** | Search results update (list re-render) | React filters synchronously in `useMemo`; static toggles `hidden` and uses `replaceChildren()`; no animation; result count is not announced in React. | 120 ms container-level fade + 4 px rise; no per-card stagger; preserve input focus; announce result count with `aria-live`. | Typing, category/level/tag filters, clear filters, search submit | `App.tsx:51-73`; `index.css`; `site.js:98-185`; `site.css`; `search.html` |
| **T8** | Scroll restoration on return to a list | No explicit handling. React keeps the old offset; static relies on native browser restoration. | PUSH: instant top. POP/back: restore exact saved list Y; focus the origin card. No smooth scroll for route changes. | Any navigation, especially Back to `/learn`, `/paths`, `/search` | New `src/hooks/use-scroll-restoration.ts`; `App.tsx`; `index.css`; `site.js` |
| **T9** | Browser Back / Forward (POP) → any route | wouter updates location; motion direction is indistinguishable from a forward click. | Treat POP as `back` when the destination is shallower, `forward` when deeper, `lateral` when equal; reverse the slide accordingly. | Browser back/forward, swipe-back | `src/lib/transitions.ts`; scroll/focus hooks; static `site.js` |
| **T10** | In-lesson “On this page” anchor jump | Static uses native anchor + global smooth scroll; React aside is plain text and cannot jump. | Add React anchors/`id`s for parity; smooth only for explicit anchor jumps; `scroll-margin-top` for the sticky header; reduced motion jumps instantly. | Clicking an aside link | `App.tsx:91-100`; `index.css`; `lesson.html:24-82`; `site.css`; `site.js` |
| **T11** | Any route → 404 | Instant replacement. | Opacity-only fade (no horizontal/vertical slide); focus the 404 heading; scroll to top. | Unknown URL, missing lesson slug | `App.tsx:134`, `:148`; `index.css` |
| **T12** | Static full-document navigation (all routes) | Full page load with no cross-document transition; browser default scroll. SPA-style route transitions are impossible here. | Same-origin **cross-document View Transition** where supported (`@view-transition`), with `site-main` as the named region. Fallback: no animation (or 120 ms opacity entry for in-site links only). | Any static `<a>` navigation, language switch | `base.html`, `site.css`, `site.js`, `build.py` |
| **T13** | Initial load / deep link | Home hero plays `.rise-in`; other routes have no entrance motion. | No route animation on first load or deep links. Remove the blanket hero entrance or gate it to an explicit first-visit moment. | First document load, direct URL, refresh | `App.tsx:49`; `index.css:351-352`; static `site.css` |
| **T14** | Any page/language transition → Arabic code blocks | Code is LTR today via `.code-box` and `<pre dir="ltr">`, but no transition-specific isolation exists. | Never apply directional transforms or `view-transition-name` to `pre`/`code`. Code is captured only as part of the parent page snapshot; direction remains LTR. | All transitions that contain code | `index.css:347`; `App.tsx:93`; `lesson.html:38`; `site.css:224-227` |

**Notes on inventory gaps:** There are no lesson tabs, no lesson accordion, and no mobile lesson drawer in the current codebase. T6 covers the only mobile navigation disclosure. If those UI patterns are added later, they should reuse the same tokens and reduced-motion rules, but they are not part of this plan.

---

## 4. Technical approach

### 4.0 Principles

1. **Progressive enhancement, never a gate.** Navigation works with zero animation. View Transitions is an enhancement, not a routing dependency.
2. **Animate only `transform` and `opacity`.** No width/height/top/left animation on route content. Exception: the mobile disclosure may animate a grid row/height because it is a small, contained element; it still gets a reduced-motion branch.
3. **Short and quiet.** Route content: 120–200 ms. Language switch: 200 ms. Micro-transitions: 120–160 ms. Nothing over 320 ms.
4. **Direction is logical, not physical.** Compute the horizontal sign from `dir` and navigation kind; never hard-code `translateX(20px)` for both LTR and RTL.
5. **One authority for scroll.** Route changes never use smooth scrolling. Explicit in-page anchors may smooth-scroll only when motion is allowed.
6. **Reduced motion wins.** If `matchMedia('(prefers-reduced-motion: reduce)')` matches, skip View Transitions entirely and use instant updates.

### 4.1 Direction model

Define two logical signs in CSS:

```css
:root {
  --motion-dir: 1;  /* 1 = LTR, -1 = RTL */
  --motion-nav: 1;  /* 1 = forward, -1 = back, 0 = lateral */
}
:root[dir="rtl"] { --motion-dir: -1; }
html[data-nav="forward"] { --motion-nav: 1; }
html[data-nav="back"]    { --motion-nav: -1; }
html[data-nav="lateral"] { --motion-nav: 0; }
```

The horizontal offset is always:

```css
translateX(calc(var(--motion-dir) * var(--motion-nav) * var(--motion-distance-md)))
```

Consequences:

| Navigation | LTR | RTL |
| --- | --- | --- |
| Forward (deeper / Next) | New enters from the **right**; old exits left | New enters from the **left**; old exits right |
| Back (shallower / Previous) | New enters from the **left**; old exits right | New enters from the **right**; old exits left |
| Lateral (peer views) | Vertical only (4 px rise + fade) | Vertical only |
| Language switch to RTL | New enters from the **left** (new inline-end) | — |
| Language switch to LTR | New enters from the **right** (new inline-end) | — |

Route depth ranking for T1/T9:

| Rank | Routes |
| --- | --- |
| 0 | `/` |
| 1 | `/learn`, `/search` (static only), `/paths`, `/projects`, `/docs`, `/references`, `/about`, `/contact` |
| 2 | `/lesson/:slug` |

Rules:

- `rank(next) > rank(current)` → `forward`.
- `rank(next) < rank(current)` → `back`.
- Equal rank, and not a lesson-to-lesson pager action → `lateral`.
- Lesson-to-lesson: Next → `forward`, Previous → `back`. If the category changes, use a vertical 12 px + fade instead of horizontal, because continuity within a category is no longer implied.
- Language switch: `data-nav="locale"`; use the **target** direction’s `--motion-dir`. Crossfade plus a small 12 px inline shift. Do not use `--motion-nav`.

### 4.2 React implementation

Add three small modules and wire them into `App.tsx`:

1. **`src/lib/transitions.ts`**
   - `prefersReducedMotion()` using `matchMedia`.
   - `supportsViewTransitions()` using `'startViewTransition' in document`.
   - `runViewTransition(update: () => void, kind: 'forward' | 'back' | 'lateral' | 'locale')`:
     - Set `document.documentElement.dataset.nav = kind` before the snapshot.
     - If motion is allowed and VT is supported, call `document.startViewTransition(() => flushSync(update))`.
     - If not, call `update()` immediately.
     - Return the transition’s `finished` promise (or `Promise.resolve()`).
     - Clear `data-nav` and `data-transitioning` in `finally`.
   - `navKindFor(from: string, to: string)` implementing the rank table and explicit lesson direction.

2. **`src/components/app-link.tsx`**
   - Wraps wouter’s `Link`.
   - Intercepts only unmodified left clicks on same-origin, non-hash, non-download links with no `target`.
   - Calls `event.preventDefault()` and starts the transition explicitly. wouter 3.13 calls the passed `onClick` first and skips its own navigation when `defaultPrevented` is true (verified in `wouter/src/index.js:273-290`), so this is safe.
   - For modified clicks, external links, `mailto:`, hash links, and `target="_blank"`, do nothing and let the browser handle it.
   - Supports a `navKind` prop (`forward`, `back`, `lateral`, `auto`), used by lesson cards, breadcrumbs, and the pager.

3. **`src/hooks/use-route-behavior.ts`** (or two hooks)
   - `useScrollRestoration`: manage `history.scrollRestoration = 'manual'`, save list scroll positions in `sessionStorage`, scroll top on PUSH, restore on POP.
   - `useRouteFocus`: after the transition resolves (or on the next frame when there is no VT), focus `#route-content h1` or `#main`; set `tabIndex=-1` if needed.

Wire-up in `App.tsx`:

- Replace all internal `<Link>` uses with `<AppLink>`. Pass `navKind="back"` for breadcrumbs and Previous, `navKind="forward"` for Next/lesson cards/path rows, and `navKind="lateral"` for header/footer peer navigation.
- Wrap the routed area in a stable element with a transition name:

```tsx
<div id="route-content" className="route-content">
  <Switch>{/* routes */}</Switch>
</div>
```

- Name only the route content for the slide. Keep the header and footer outside the animated region. Add a `site-footer` class to the React `Footer` (the static footer already has it):

```css
.topbar       { view-transition-name: site-header; }
#route-content{ view-transition-name: site-route; }
.site-footer  { view-transition-name: site-footer; }

::view-transition-old(site-header),
::view-transition-new(site-header),
::view-transition-old(site-footer),
::view-transition-new(site-footer) {
  animation: none; /* keep global chrome visually stable */
}
```

- For the fallback path (no VT), add a keyed wrapper or a `data-route` attribute and a short CSS `route-in` animation. It must not run on initial load.
- Set `document.documentElement.dataset.nav` from the navigation helper. Do not rely on `useEffect` to set it after the fact.

**Important React detail — `flushSync`:** View Transitions captures the new snapshot after the update callback resolves. React 19’s state updates are asynchronous by default, so wrap the route/locale state update in `flushSync` from `react-dom` inside the `startViewTransition` callback. Do not call `setLocation` directly without `flushSync`.

**Locale fix:** Move the `lang`/`dir` work out of the post-paint effect into a synchronous handler:

```tsx
const applyLocale = (next: Locale) => {
  const nextDir = next === 'ar' ? 'rtl' : 'ltr';
  runViewTransition(() => {
    flushSync(() => {
      setLocale(next);
      document.documentElement.lang = next;
      document.documentElement.dir = nextDir;
    });
    localStorage.setItem('dcr-locale', next);
  }, 'locale');
};
```

Keep the existing effect as a defensive fallback for initial mount, or replace it with `useLayoutEffect` so the first paint matches the saved locale.

### 4.3 Static-site implementation

The static site cannot use SPA route transitions because every navigation is a new document. Use **cross-document view transitions** as the primary enhancement:

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
}

.topbar      { view-transition-name: site-header; }
#main        { view-transition-name: site-main; }
.site-footer { view-transition-name: site-footer; }

::view-transition-old(site-header),
::view-transition-new(site-header),
::view-transition-old(site-footer),
::view-transition-new(site-footer) {
  animation: none;
}
```

If a target browser does not accept `@view-transition` nested in a media query, keep the at-rule global and rely on the `prefers-reduced-motion: reduce` block to neutralize all `::view-transition-*` animations.

Add direction metadata before the new document paints:

- In `site.js`, intercept same-origin link clicks and store the computed navigation kind in `sessionStorage` (`dcr-nav`) plus the current scroll Y for language switches.
- In `base.html`, add a tiny inline head script that reads `sessionStorage.dcr-nav` and sets `document.documentElement.dataset.nav` before CSS paints. Default to `lateral`, and clear the key after reading so a refresh does not inherit a stale direction.
- Optionally use `pageswap` / `pagereveal` with `viewTransition.types` where supported, but do not require it. The sessionStorage + `data-nav` path is the baseline. For language switches, restore the saved scroll Y in `pagereveal` when available so the new snapshot is captured at the restored position; otherwise restore immediately after load.

CSS for the static route region:

```css
@keyframes route-old-forward {
  to { opacity: 0; transform: translateX(calc(-1 * var(--motion-dir) * 16px)); }
}
@keyframes route-new-forward {
  from { opacity: 0; transform: translateX(calc(var(--motion-dir) * 16px)); }
}
@keyframes route-old-back {
  to { opacity: 0; transform: translateX(calc(var(--motion-dir) * 16px)); }
}
@keyframes route-new-back {
  from { opacity: 0; transform: translateX(calc(-1 * var(--motion-dir) * 16px)); }
}
```

Select the keyframes with `html[data-nav="forward"]` / `[data-nav="back"]`; use a fade-only branch for `lateral` and `locale`.

**Static fallback when cross-document VT is unsupported:** no page animation. Do not fake a slide with a CSS entrance animation on every load; that would hurt perceived performance and delay LCP. Optionally add a 120 ms opacity-only entry for links clicked inside the site (flagged in `sessionStorage`), never for direct loads or refreshes.

**Static language switch:** the selector performs a full navigation (`site.js:24-27`). Add a `dcr-locale-switch` flag before `window.location.href`; save `scrollY` on `pagehide`; on load, restore that Y and use `data-nav="locale"` so CSS uses a crossfade only. Do not attempt a directional slide here — the old and new documents have different `dir`, and cross-document pseudo-elements render in the new document’s context.

**Static mobile menu and filters:** these are same-document behaviors and can use the same CSS transitions as React. `site.js` already owns the toggle (`:29-35`) and filtering (`:98-185`); add/remove `data-open`, `data-updating`, or `data-enter` classes and let CSS handle the motion. Keep `hidden` for accessibility, but delay setting `hidden` until the exit transition ends (or set it immediately under reduced motion).

### 4.4 Transition-by-transition specification

| ID | Mechanism | Direction rule | Reduced-motion fallback | Focus | Scroll | Static fallback |
| --- | --- | --- | --- | --- | --- | --- |
| **T1** | Same-document View Transition on `#route-content`; CSS fallback `route-in` keyed by route. | Forward/back by rank; peers lateral. LTR/RTL mirrored by `--motion-dir`. | Skip VT; instant route swap; no CSS entrance. | Focus new `h1` after transition; `tabIndex=-1`. | PUSH → top (instant); POP → restore; lateral → top. | Cross-document VT fade/slide by path depth; if unsupported, instant full load. |
| **T2** | VT forward; `#route-content` slide 24 px + fade. Optional shared card→title morph later. | Always forward. LTR enters from right; RTL from left. | Instant detail render; no slide. | Focus lesson `h1`. | Top. | Cross-document forward; fallback instant; top. |
| **T3** | VT on `#route-content`; Next forward / Previous back. | Same category: horizontal 24 px. Category change: 12 px vertical + fade. Mirrored in RTL. | Instant lesson replacement. | Focus new lesson `h1`; announce title. | Top. | Pager links carry `data-nav`; cross-document forward/back; top. |
| **T4** | VT back; reverse of T2. | Back. LTR enters from left; RTL from right. | Instant list render. | Restore focus to originating card (`data-testid`/slug), else list `h1`. | Restore saved list Y inside the update callback; no smooth scroll. | Browser Back uses native restoration; explicit “Lessons” link loads top; no custom override. |
| **T5** | VT with `data-nav="locale"`; crossfade + 12 px inline shift. Apply `lang`/`dir` inside callback with `flushSync`. | Use **target** dir. en/fr→ar enters from left; ar→en/fr enters from right. en↔fr: crossfade only. | Instant locale swap; no fade if strict; focus stays on selector. | Keep focus on the `<select>`; announce new language via `aria-live` if desired. | Preserve current Y; do not jump. | Full navigation; cross-document crossfade only; preserve Y via sessionStorage; do not move focus after reload. |
| **T6** | CSS transition on the disclosure panel; no VT. | Vertical only; RTL unaffected. | No transform; instant show/hide (or 120 ms opacity max). | Toggle retains focus; `aria-expanded`; Escape closes and returns focus; no focus trap. | No change. | Same CSS/JS; `hidden` after exit; restore toggle focus. |
| **T7** | CSS container fade + 4 px rise; no per-card VT. | Vertical only; RTL unaffected. | Instant list update; no animation. | Keep focus in the search input; `aria-live="polite"` on the result count. | Preserve current position; no jump. | Same class toggling in `site.js`; search results use a container fade. |
| **T8** | JS `window.scrollTo(0, 0)` on PUSH; sessionStorage map on POP; `history.scrollRestoration='manual'` in React. | N/A. | Same behavior; instant always. | Focus target after scroll completes. | Exact restore on POP; top on PUSH. | Native `scrollRestoration='auto'`; save/restore only for language switch. |
| **T9** | Same VT machinery as T1; POP maps to back/forward by rank. | Back for shallower destination; forward for deeper; lateral for equal. | Instant. | Restore origin focus if available, else heading. | Restore saved Y. | Native browser behavior; no custom direction unless link interception recorded it. |
| **T10** | JS `scrollIntoView({ behavior: motionOK ? 'smooth' : 'auto' })` or CSS smooth gated by media query. | Vertical only; no mirroring. | Instant jump. | Move focus to target section heading (`tabIndex=-1`). | To target with `scroll-margin-top: 84px`. | Keep native anchors; add `scroll-margin-top` and reduced-motion-aware smooth behavior. |
| **T11** | VT opacity-only fade; no slide. | None. | Instant 404. | Focus 404 `h1`. | Top. | Cross-document fade; fallback instant. |
| **T12** | `@view-transition { navigation: auto; }`; named `site-main`; optional `pageswap`/`pagereveal` for types. | `data-nav` from link interception; mirrored by `--motion-dir`. | Disable `@view-transition` inside `prefers-reduced-motion: reduce`; instant document load. | Native browser focus; optionally focus `#main` only for in-site navigation. | Native; language switch restores Y. | This **is** the static fallback; if unsupported, no animation. |
| **T13** | None. | None. | None. | Normal page focus. | Top/native. | None. |
| **T14** | No transform on `pre`/`code`; parent snapshot only. | N/A; always LTR. | N/A. | N/A. | N/A. | Same isolation. |

### 4.5 Scroll and focus implementation details

**React scroll hook**

- Set `history.scrollRestoration = 'manual'` once on mount.
- Save entries in `sessionStorage` under a new key such as `dcr-scroll`:
  - `{ [pathname + search]: scrollY }`
- Save on `pagehide` and before each intercepted navigation.
- On `PUSH`/`REPLACE`: `window.scrollTo(0, 0)`.
- On `POP`: if the destination is a list route (`/learn`, `/paths`, `/` with a list anchor), restore the saved Y **inside** the View Transition update callback so the new snapshot is captured at the restored position. Otherwise scroll to top.
- Do not call `scrollTo({ behavior: 'smooth' })` for route changes. Remove the global `html { scroll-behavior: smooth; }`; if anchor jumps need smoothing, use an explicit `scrollIntoView({ behavior: 'smooth' })` in the anchor handler, gated by reduced motion.

**React focus hook**

```ts
function focusRouteHeading() {
  const heading = document.querySelector<HTMLElement>(
    '#route-content h1, #main h1'
  );
  const target = heading ?? document.querySelector<HTMLElement>('#route-content, #main');
  if (!target) return;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
```

- Call after `transition.finished`, or in `requestAnimationFrame` when there is no VT.
- Do not focus on first load.
- For T4, prefer the originating lesson card if it is still in the DOM; otherwise focus the list heading.
- For T5, do not move focus away from the language selector. Announce the change with a polite live region using the existing native language labels; do not add new visible copy.

**Static focus**

- Keep native browser focus on full loads. Add `tabindex="-1"` to `#main` (and optionally to `h1`) so in-site navigation can focus it if desired.
- Set a `dcr-internal-nav` flag on intercepted link clicks; on load, focus `#main` only when the flag is present. Clear the flag after focusing.
- Do not focus on direct loads, refreshes, or language switches where the selector should remain the user’s anchor.

### 4.6 Isolation rules: code blocks, sticky chrome, and RTL

- **Code blocks:** keep the existing `direction: ltr`, `text-align: left`, and `<pre dir="ltr">`. Never assign a `view-transition-name` to `pre`, `code`, or `.code-box`. They are captured only as part of the `site-route` / `site-main` snapshot, so their internal text direction cannot be altered by the transition.
- **Sticky header:** name it `site-header` and set `animation: none` on its old/new pseudo-elements. This prevents the sticky/backdrop-blur header from sliding with the content. Test `backdrop-filter` in Chrome and Safari; if snapshots show artifacts, fall back to letting the header crossfade as part of the root.
- **Footer:** same treatment as the header (`site-footer`, no animation).
- **Route wrapper:** do not set `overflow: hidden` on `#route-content`; it clips shadows and can break sticky children. If a transform creates a containing block for fixed descendants, keep fixed elements outside the wrapper.
- **RTL:** use logical properties for spacing and `scroll-margin`; use `--motion-dir` for horizontal motion. Never use `left`/`right` in transition keyframes.
- **Scrollbar gutter:** add `scrollbar-gutter: stable` to `html` if any transition locks scrolling; this avoids a width jump when the scrollbar disappears. Prefer not to lock scrolling at all during View Transitions.

### 4.7 Browser support and fallback chain

| Capability | Primary | Fallback 1 | Fallback 2 |
| --- | --- | --- | --- |
| Same-document VT (React) | `document.startViewTransition` | CSS `route-in` animation (transform/opacity) | Instant route swap |
| Cross-document VT (static) | `@view-transition { navigation: auto; }` | No animation | No animation |
| Direction metadata | `data-nav` + `--motion-dir` | CSS-only crossfade | Instant |
| Reduced motion | Skip VT entirely; durations 0; no smooth scroll | — | — |

Feature detection must never throw. `supportsViewTransitions()` should be a simple `typeof document.startViewTransition === 'function'`. If the API exists but the transition rejects (e.g. duplicate names, interrupted transition), catch and continue; navigation must still complete.

---

## 5. Motion tokens

### 5.1 Single source of truth

Create one shared stylesheet and consume it in both targets:

- **Source:** `artifacts/dev-code-resources/shared/motion.css`
- **React:** add `@import '../shared/motion.css';` near the top of `src/index.css` (after the existing font/Tailwind imports, before Tailwind custom at-rules).
- **Static:** copy the same file to `output/assets/motion.css` in `build.py` alongside `site.css`/`site.js` (`build.py:337-338`), and link it in `base.html` before `site.css`.

This avoids two drifting token sets. If a shared source is not desired, duplicate the block with a “keep in sync” comment in both `src/index.css` and `static_site/static/site.css`; the shared file is preferred.

### 5.2 Proposed tokens

```css
:root {
  /* Duration */
  --motion-dur-instant: 0ms;
  --motion-dur-fast: 120ms;
  --motion-dur: 200ms;
  --motion-dur-slow: 320ms;

  /* Easing */
  --motion-ease-out: cubic-bezier(.22, 1, .36, 1);
  --motion-ease-in-out: cubic-bezier(.65, 0, .35, 1);
  --motion-ease-standard: cubic-bezier(.2, .8, .2, 1);

  /* Distance */
  --motion-distance-xs: 4px;
  --motion-distance-sm: 12px;
  --motion-distance-md: 24px;

  /* Stagger, used sparingly (never for long lists) */
  --motion-stagger: 24ms;

  /* Direction and navigation kind (set by dir attribute / JS) */
  --motion-dir: 1;  /* 1 = LTR, -1 = RTL */
  --motion-nav: 1;  /* 1 = forward, -1 = back, 0 = lateral */
}
:root[dir="rtl"] { --motion-dir: -1; }
html[data-nav="forward"] { --motion-nav: 1; }
html[data-nav="back"]    { --motion-nav: -1; }
html[data-nav="lateral"] { --motion-nav: 0; }
```

Names are prefixed with `--motion-` to avoid collisions with Tailwind v4 theme variables such as `--ease-out`.

Suggested usage:

| Token | Use |
| --- | --- |
| `--motion-dur-fast` | Hover/state, mobile disclosure, result fades |
| `--motion-dur` | Page/lesson content, language switch |
| `--motion-dur-slow` | Rare, large-surface transitions only (avoid for navigation) |
| `--motion-distance-xs` | Peer-page vertical rise |
| `--motion-distance-sm` | Language switch, category-change lesson transition |
| `--motion-distance-md` | List↔detail and Next/Previous horizontal slide |
| `--motion-stagger` | Optional small group entrance; cap to first 6 items |

### 5.3 Reduced motion branch

The reduced-motion rules belong in the shared stylesheet so both targets inherit them:

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --motion-dur-fast: 0ms;
    --motion-dur: 0ms;
    --motion-dur-slow: 0ms;
    --motion-distance-xs: 0px;
    --motion-distance-sm: 0px;
    --motion-distance-md: 0px;
    --motion-stagger: 0ms;
  }

  html { scroll-behavior: auto; }

  .rise-in,
  .route-content[data-entering],
  .menu-panel[data-open],
  .results-updating {
    animation: none !important;
  }

  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation: none !important;
  }

  /* Legacy safety net for components that do not use the tokens yet */
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
```

Additionally, the JS helpers must skip `startViewTransition` entirely when reduced motion matches:

```ts
const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (motionOK && supportsViewTransitions()) {
  // startViewTransition
} else {
  update();
}
```

Skipping the API (rather than starting it with zero-duration CSS) avoids a needless rendering pause and makes the behavior deterministic in tests.

### 5.4 Motion rules

- Prefer `transition` for state changes and `animation`/VT for route entrances.
- Never use `transition: all`. List the properties.
- No infinite or looping animation for navigation.
- No spring physics, no JS animation loop, no Framer Motion import.
- No animation duration above `--motion-dur-slow` (320 ms).
- Every new animation must be listed in the reduced-motion branch or use the shared tokens (which collapse to 0 ms).
- Keep the total perceived transition under 200 ms for route changes on mid-range phones.

---

## 6. Implementation sequence

### Phase 0 — Baseline and guardrails (no behavior change)

- Capture current behavior for Home→Learn→Lesson→Next→Back, language switch, mobile menu, and search filtering.
- Record baseline `typecheck`, `build`, and `build:pages` results.
- Confirm the localStorage keys and copyright notices are untouched.
- Add the transition inventory (this document) to the PR description.

### Phase 1 — Tokens, reduced motion, and scroll correction

- Add `shared/motion.css` (or duplicate tokens in both CSS files).
- Wire the shared stylesheet into React and the static build.
- Remove global `html { scroll-behavior: smooth; }` from both targets; replace with explicit anchor behavior.
- Add the reduced-motion rules to both targets.
- Add `scrollbar-gutter: stable` if scroll locking is used.
- Acceptance: no visual changes on normal loads; reduced-motion users see no motion; route changes no longer animate scroll.

### Phase 2 — React navigation foundation + T1/T2/T4

- Add `src/lib/transitions.ts`, `src/components/app-link.tsx`, and the scroll/focus hooks.
- Replace internal `Link` usage with `AppLink`.
- Wrap routes in `#route-content`; add the `site-route`/`site-header`/`site-footer` transition names.
- Implement T1 (peer/lateral + rank direction), T2 (list→detail), T4 (detail→list with scroll/focus restore).
- Acceptance: keyboard and pointer navigation both work; Back restores the list Y; focus lands on the heading; modified clicks still open new tabs.

### Phase 3 — T3 and T5

- Add `navKind="forward"` / `"back"` to pager links and related cards.
- Handle category boundary as a vertical fade.
- Move `lang`/`dir` application into the locale handler; wrap it in the transition helper with `flushSync`.
- Preserve scroll and selector focus on locale change.
- Acceptance: en→ar and ar→en are visually mirrored; en↔fr crossfades; code blocks stay LTR; no first-paint LTR flash on a saved Arabic locale.

### Phase 4 — T6/T7/T8/T10

- Add mobile disclosure enter/exit CSS and `aria-expanded`/`aria-controls` in React.
- Add Escape handling and focus return.
- Add container-level result animation and `aria-live` result counts.
- Add React in-lesson anchors/`id`s for parity with the static aside.
- Add `scroll-margin-top` to lesson sections.
- Acceptance: mobile menu is usable with keyboard and screen reader; filtering does not steal focus; result count is announced; aside links smooth-scroll only when allowed.

### Phase 5 — Static parity (T12 + static T5/T6/T7/T10)

- Add `motion.css` copy/link in `build.py`/`base.html`.
- Add `@view-transition`, named regions, and directional keyframes to `site.css`.
- Add link interception, `data-nav` bootstrap, scroll save/restore, mobile disclosure classes, and result animation classes to `site.js`.
- Add `data-nav` attributes to the lesson pager links in `lesson.html`.
- Keep `prefers-reduced-motion` disabling cross-document VT.
- Acceptance: `build:pages` succeeds; static pages navigate with cross-document VT in supporting browsers and instantly elsewhere; no generated-link errors.

### Phase 6 — QA and sign-off

- Run the full test matrix in Section 7.
- Compare React and static visually at the same routes and locales.
- Check bundle size (no new dependency; tokens are tiny CSS).
- Confirm no changes to content, translations, colors, typography, spacing, icons, or branding.

---

## 7. Test plan

### 7.1 Commands

```sh
pnpm --filter @workspace/dev-code-resources run typecheck
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run build
pnpm --filter @workspace/dev-code-resources run build:pages
```

For manual review:

```sh
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run dev
python3 -m http.server 4174 --directory artifacts/dev-code-resources/output
```

### 7.2 Manual matrix

| Dimension | Cases |
| --- | --- |
| Locale | en (LTR), fr (LTR), ar (RTL) |
| Route flow | Home→Learn→Lesson→Next→Next→Previous→Back; Learn search/filter; Paths→Lesson; Projects→Lesson; References; Help; 404 |
| Input | Mouse, keyboard (Tab/Enter/Space), browser Back/Forward, swipe-back where available |
| Motion | `prefers-reduced-motion: no-preference` and `reduce` |
| Viewport | 1440 px desktop, 768 px tablet, 390 px mobile |
| Static | Supporting and non-supporting cross-document VT browsers |
| Persistence | Favorite and completion toggles before/after navigation; reload; locale reload |

### 7.3 Specific assertions

- **Direction:** Forward in LTR enters from the right; forward in RTL enters from the left. Back reverses both. Peer views do not slide horizontally.
- **Language:** en→ar and ar→en are mirrored; en↔fr crossfades; `lang`/`dir` are correct on the first frame after the switch; no horizontal scrollbar appears in RTL.
- **Code:** every Arabic lesson’s `pre`/`code` remains LTR, left-aligned, and unclipped during and after transitions.
- **Scroll:** new pages start at Y=0; returning to `/learn` restores the exact list Y; no smooth scroll on route changes; `scroll-behavior` is `auto` under reduced motion.
- **Focus:** after navigation, focus is on the new `h1` (or main); after closing the mobile menu, focus returns to the toggle; language switch keeps focus on the selector.
- **Search:** typing preserves input focus; result count updates; `aria-live` announces changes; no per-card stagger on every keystroke.
- **Static:** `build:pages` passes `validate_generated_links`; cross-document VT works on same-origin links; unsupported browsers load instantly; back/forward restoration still works.
- **Regression:** `dcr-favorites`, `dcr-completed`, `dcr-locale`, `dcr-theme`, and `dcr-feedback` behave exactly as before; no new localStorage key is required for correctness (only `dcr-scroll`/`dcr-nav` as optional session data).
- **Build integrity:** no new runtime dependency; no changes to `package.json` license/author fields; copyright notice untouched.

### 7.4 Performance and accessibility checks

- Lighthouse/Performance: no long tasks attributable to transitions; CLS remains 0; LCP is not delayed by an initial entrance animation.
- Chrome DevTools Rendering: emulate `prefers-reduced-motion: reduce` and confirm no transform-based movement and no smooth scroll.
- Accessibility tree: `aria-expanded` on the mobile toggle; `aria-live="polite"` on result counts; focus visible on the new heading; no focus trap in the disclosure.
- Reduced-motion users must never wait for a transition promise; updates are immediate.

---

## 8. Risks and mitigations

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| React 19 + `startViewTransition` timing | The new snapshot is captured before React commits if state updates are not flushed. | Wrap route/locale updates in `flushSync` inside the transition callback. |
| Duplicate `view-transition-name` values | Multiple elements with the same name cause the transition to be skipped or rejected. | One `site-route`, one `site-header`, one `site-footer`; never name individual cards/code blocks except an explicitly cleared shared-element morph. |
| Sticky header / `backdrop-filter` artifacts | Snapshotting a sticky, blurred header can produce a visible offset or rasterization jump. | Name the header, set `animation: none`, test Safari/Chrome; fall back to crossfade if artifacts remain. |
| RTL sign mistakes | Hard-coded `left`/`right` produces non-mirrored motion. | Use `--motion-dir` and logical properties; add en/fr/ar visual checks to every transition PR. |
| Scroll/focus race | Focusing before scrolling can jump the page; restoring scroll after the snapshot shows the wrong frame. | Restore scroll inside the update callback; focus after `transition.finished` with `preventScroll: true`. |
| Static cross-document support | Not every browser supports `@view-transition`; GitHub Pages hosting is otherwise fine. | Feature-detect via CSS media/at-rule; provide an instant fallback; never block links with JS. |
| LCP regression | A page entrance animation that starts at opacity 0 can delay perceived paint. | No initial-load animation; static entry animation only for in-site clicks and only if VT is unsupported. |
| Global smooth scroll removal | Anchor links may lose their current smooth feel. | Add explicit `scrollIntoView({ behavior: 'smooth' })` for anchors, gated by reduced motion. |
| Scope creep | “While we’re here” changes to color/spacing/copy/i18n are out of scope. | Keep PRs limited to the files listed in Section 3; reject unrelated diffs. |
| Reduced-motion OS setting changes at runtime | A user can change the setting without reloading. | Re-evaluate `matchMedia` on each navigation; optionally add a `change` listener to update a flag. |

---

## 9. Out of scope / non-goals

- Colors, typography, spacing, icons, branding, copy, content edits, translations, and i18n strings.
- Any non-navigation component (forms, cards’ visual design, project content, help topics).
- Changing lesson order, path membership, or previous/next semantics (currently global array order).
- Adding a React `/search` route to mirror the static `/search` page.
- Theme-switch animation (non-navigation; can reuse tokens later).
- Framer Motion or any new animation dependency.
- Selecting the fourth locale; the direction model supports either LTR or RTL when it is chosen.
- Copyright/license header changes.

---

## 10. Open questions

1. **Peer top-level views:** confirm the recommendation of a crossfade + 4 px rise rather than a horizontal slide. Horizontal motion implies hierarchy that does not exist between Lessons, Paths, Projects, and Help.
2. **Shared card→title morph:** worth the extra complexity and `view-transition-name` lifecycle risk? Recommendation: ship the directional slide first; consider the morph only after the baseline is stable.
3. **Static cross-document VT:** is a no-animation fallback acceptable for browsers without `@view-transition`? Recommendation: yes; do not fake motion on every full load.
4. **Previous/next scope:** keep the current global array neighbors, or change to category-scoped neighbors? Recommendation: keep current behavior in this task; changing scope is a separate navigation/content decision.
5. **Focus on static loads:** should in-site static navigation focus `#main` automatically? Recommendation: yes only for intercepted in-site links; never for direct loads, refreshes, or language switches.
6. **Fourth locale direction:** confirm whether it is LTR or RTL so the token defaults and static template `dir` logic can be finalized when the locale is selected.
