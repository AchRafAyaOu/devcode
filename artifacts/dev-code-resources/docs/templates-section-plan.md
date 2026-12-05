# Ready-made Templates — Implementation Plan

**Status:** proposal only — no production code written
**Scope:** Projects page, React app + Jinja static site
**Date:** 2026-12-05
**Reference sample:** `Tmplates-exmple/` (rough draft; not to be copied)

---

## 1. Summary

The Projects page currently presents four written project briefs. This plan adds a second, clearly separated block — **Ready-made Templates** — where a learner can browse small, self-contained HTML/CSS/JS templates, open a live preview in an isolated frame, and read the source file by file.

The feature is read-only: no editor, no backend, no accounts, no downloads. It reuses the existing content pipeline: one typed source of truth in React, exported to `.content-data.json`, rendered by Jinja, with a small progressive-enhancement controller in `site.js`.

### Recommended shape (top three)

1. **Placement** — keep it on `/projects`, below the four briefs, with `id="templates"`; no new route or top-level nav item.
2. **Data** — a dedicated `src/templates/` registry with localized metadata and a `files[]` array; export it once to the static snapshot.
3. **Experience** — an accessible native `<dialog>` with a sandboxed `srcdoc` preview and a tabbed, tokenized code viewer; the static site gets the same behavior from the same JSON.

### Success criteria

- A learner can find, filter, preview, and read every template in under three interactions.
- No new runtime dependency and no network request inside the preview.
- React and static pages show the same templates, labels, filters, and states.
- Works at 1440 / 1024 / 768 / 390 px in en / fr / ar, keyboard-only, and reduced motion.
- Projects page LCP and CLS do not regress; the payload stays within the budget in §10.
- No change to existing lesson, path, project-brief, header, or navigation behavior.

---

## 2. Current state

### 2.1 React app

- Entry: `src/App.tsx`. All page components live in this one file; `src/components/app-link.tsx` is the only extracted navigation component.
- Routes: `/`, `/learn`, `/lesson/:slug`, `/paths`, `/projects`, `/docs`, `/references`, `/about`, `/contact`, plus a catch-all 404.
- Internal navigation uses `<AppLink href navKind="auto|forward|back|lateral">`. `navKind` is metadata only; it does not change routing behavior.
- Locale state lives in `App` (`en` | `fr` | `ar`), persisted in `localStorage` under `dcr-locale`; `document.documentElement.lang/dir` is updated in an effect.
- Theme state is persisted under `dcr-theme`; favorites and completed lessons under `dcr-favorites` / `dcr-completed`.
- No iframe, `srcdoc`, or `sandbox` usage exists anywhere in `src/` today.

### 2.2 Projects page today

`ProjectsPage` (`src/App.tsx:138`) renders:

- Page header: eyebrow (`labels.projectFlow`), `h1` (`text.projectsTitle`), lead (`text.heroSub`).
- A two-column grid (`lg:grid-cols-2`) of four briefs from `projects` in `src/content.ts`.
- Each card: brief number, title, icon, category badge, time, description, a “steps” box, and up to three lesson links filtered by category.
- Cards are `<article>` elements, not links; lesson tags are the only interactive elements.

The static equivalent is `static_site/templates/projects.html`, which loops over `data.projects` and renders the same information with `.project-card`, `.project-card-head`, `.project-card-body`, `.badge`, and `.tag` classes.

### 2.3 Content and labels

- `src/content.ts` defines `Lesson`, `lessons`, `categories`, `paths`, and `projects`. The `projects` array is four briefs with `id`, localized `title`, `category`, localized `time`, localized `desc`, and localized `steps` (`src/content.ts:193-198`).
- Localization helper `t(en, fr, ar)` returns `Record<Locale, string>`; the same pattern should be used for template metadata.
- `src/refinements.ts` exports `labels` per locale (page-specific chrome such as `projectFlow`, `buildBrief`, `steps`, `originalExample`) and `tokenizeCode()` for syntax highlighting.
- `src/App.tsx` exports `ui` per locale (generic labels such as `projectsTitle`, `heroSub`, `beginner`, `minutes`, `search`, `clear`, `empty`). `scripts/export-static-content.ts` imports `ui` and serializes it for Jinja.
- `labels` contains one function (`aboutDetail`); the export script replaces it with a precomputed string. Any new nested label object must remain JSON-serializable.

### 2.4 Design and code display

- React tokens are HSL semantic variables in `src/index.css` (`--primary` green, `--card`, `--border`, `--muted-foreground`, `--secondary`, `--accent`) consumed through Tailwind utilities.
- Static tokens are named variables in `static_site/static/site.css` (`--paper`, `--surface`, `--ink`, `--muted`, `--line`, `--soft`, `--green`, `--apricot`, `--code`, `--code-text`).
- Both use the same fonts (DM Sans, Manrope, IBM Plex Mono) and a dark `--code` panel (`#18232a` in React, `#18252b` in static).
- Existing code display: `.code-box` + `.code-top` + `<pre dir="ltr"><code>`; lesson pages use `tokenizeCode()` and map tokens to `syntax-tag`, `syntax-string`, `syntax-keyword`, `syntax-value`, `syntax-comment`, and `plain` classes.
- Motion tokens live in `shared/motion.css`; reduced motion collapses durations to `0ms` and disables the listed animations. `--motion-dur-fast: 120ms`, `--motion-dur: 200ms`, `--motion-ease-out`.

### 2.5 Static pipeline

- `scripts/export-static-content.ts` builds `.content-data.json` inside `static_site/` from `ui`, `labels`, `categories`, `lessons`, `paths`, and `projects`.
- `static_site/build.py` validates that snapshot, renders Jinja pages into a temporary directory, copies `site.css`, `site.js`, and `shared/motion.css`, validates generated local links, and then replaces `output/`.
- Current static project validation checks unique IDs and localized `title`, `time`, `desc`, and `steps` (`build.py:160-169`).
- `base.html` loads `motion.css`, `site.css`, and `site.js` globally; there is no per-page scripts block.
- `site.js` already implements theme, language switch, mobile nav, favorites/completed, copy buttons, lesson filters, search-page results, and feedback. It is an IIFE with feature guards.
- `static_site/` is currently **gitignored** (`.gitignore:74`) and untracked. This is a delivery risk: changes there will not be committed unless the ignore policy is revised. Do not change `.gitignore` as part of this plan without approval.

### 2.6 Constraints and invariants

- Do not modify `content.ts`, `refinements.ts`, `App.tsx`, Jinja templates, `package.json`, lockfiles, or copyright as part of the planning task. The implementation phases below may touch `App.tsx` and `refinements.ts` later, but only with explicit approval.
- Keep `AppLink` for route navigation. A same-page hash link (`#templates`) is not a route change; use a plain anchor or button and give the section `scroll-margin-top` so the sticky header does not cover it.
- Never assign `view-transition-name` to `pre`, `code`, `.code-box`, the preview iframe, or the dialog. Phase 2b (View Transitions) is deliberately not started.
- Code and preview content stay LTR even when the surrounding UI is RTL.
- No new dependency for highlighting, tabs, dialogs, or icons; use the existing Lucide icons and CSS.
- The static site must remain usable without JavaScript for card metadata; preview/source interactions are progressive enhancements.

### 2.7 Decisions at a glance (Step 3 questions)

| # | Area | Recommended default | One-line rationale |
|---|------|---------------------|--------------------|
| 1 | Placement | Section on `/projects` below the briefs, `id="templates"`; no new route/nav item | Keeps navigation stable and avoids duplicating the Projects route in the static build. |
| 2 | Data model | Dedicated typed `src/templates/` registry: localized metadata + `files[]`; exported to `.content-data.json` | Compile-time safety, zero runtime fetch, and one source of truth for React and Jinja. |
| 3 | Preview mechanism | `<iframe sandbox="allow-scripts allow-forms" srcdoc="...">` with a restrictive CSP; mount only while open | Isolates untrusted demo code, blocks network/same-origin access, and works offline. |
| 4 | Code viewer | Reuse `.code-box` + `tokenizeCode()`; filename tabs, copy button, one file rendered at a time | Matches lesson pages, adds no dependency, and keeps DOM/payload small. |
| 5 | Interaction model | Card buttons open an accessible modal dialog: split preview/source on desktop, segmented tabs on mobile | Keeps the learner in context and scales down to small screens. |
| 6 | Filters/search | Client-side search over localized name/description/tags + difficulty chips + topic chips + result count + empty/clear state | Mirrors the Learn page pattern; no backend and no pagination for a small set. |
| 7 | i18n/RTL | All chrome in `labels`/`ui` for en/fr/ar; metadata localized; code and preview declare their own direction; UI uses logical properties | The site is trilingual and RTL is a first-class requirement. |
| 8 | Static parity | Extend the export snapshot, Jinja partial, `build.py` validation, `site.js` controller, and `site.css`; no new route | Matches the existing pipeline and prevents React/static drift. |
| 9 | Motion/a11y | Native `<dialog>` + focus restore/trap, keyboard tabs, `aria-live` counts, token-based 120–200 ms motion, reduced-motion off | Aligns with the transition plan and the site’s accessibility baseline. |
| 10 | Performance | 0 new deps; ≤ 15 KB gzip React delta; ≤ 40 KB gzip total template source for 8 templates; one iframe, one code file at a time | Keeps the Projects page fast on mobile and avoids loading previews eagerly. |
| 11 | File/folder layout | `src/templates/` + `src/components/templates/`; `static_site/templates/partials/templates.html`; extend existing `site.js`/`site.css` | Mirrors current structure and avoids new build steps or shared CSS forks. |
| 12 | Scope boundary | v1: 6–8 curated read-only templates with preview, source, filters, i18n, static parity. No editing, downloads, accounts, backend, or new nav | Delivers a complete, low-risk feature and keeps the site static. |

---

## 3. Sample inventory

### 3.1 Tree and sizes

```text
Tmplates-exmple/                         100 KB total
├── index.html                            3.7 KB
├── templates.json                        2.3 KB
├── scripts/
│   ├── gallery.js                        7.2 KB
│   └── preview.js                       14.7 KB
├── styles/
│   ├── global.css                        2.4 KB
│   └── gallery.css                      15.0 KB
└── templates/
    ├── calculator/meta.json              5.5 KB
    ├── form-validation/meta.json         5.2 KB
    ├── gallery/meta.json                 4.3 KB
    ├── landing-page/meta.json            6.0 KB   ← invalid JSON
    ├── landing-page/script.js            4.7 KB   ← contaminated
    ├── todo-app/index.html               2.4 KB   ← contaminated
    └── todo-app/script.js                1.8 KB   ← contaminated
```

**Missing despite being referenced:** `templates/todo-app/meta.json`, every `style.css`, every `preview.png`, and standalone `index.html` files for calculator, form-validation, gallery, and landing-page. Most “files” exist only as escaped strings inside `meta.json`.

### 3.2 File-by-file summary

| File | Role | Keep? |
|------|------|-------|
| `index.html` | Static gallery shell: header, hero, search, difficulty chips, sort, loading/error/empty states, grid, modal markup, footer. | No — rewrite from site components. |
| `templates.json` | Gallery manifest: `version`, `updatedAt`, and five template records with `id`, `name`, `description`, `icon`, `tags`, `path`, `preview`, `files`, `difficulty`, `estimatedMinutes`. | No — English-only, references missing files, conflicts with other data. |
| `scripts/gallery.js` | Hard-coded second manifest (Arabic names, accents, `kind`) plus filtering, sorting, card rendering, theme toggle, Ctrl/Cmd+K search. | No — logic is useful as a behavior reference only. |
| `scripts/preview.js` | Third hard-coded manifest (`demos` with `html`/`css`/`js`), blob-URL iframe preview, file tabs, copy-less code display, open-in-new-tab, ESC close. | No — but the modal/tab/preview concept is the useful part. |
| `styles/global.css` | Dark/light tokens, reset, utility-ish styles. | No — site has its own tokens. |
| `styles/gallery.css` | 15 KB of gallery, card, modal, code-pane, responsive, and animation styles. | No — over-designed for our layout; reuse only ideas. |
| `templates/calculator/meta.json` | `{id, entry, files: {index.html, style.css, script.js}}` with escaped source strings. | Shape only. |
| `templates/form-validation/meta.json` | Same shape. | Shape only. |
| `templates/gallery/meta.json` | Same shape. | Shape only. |
| `templates/landing-page/meta.json` | Same intended shape, but invalid JSON: trailing markdown/transcript text after the object. | No. |
| `templates/landing-page/script.js` | Starts as a smooth-scroll script, then contains fenced markdown and a copied `todo-app/meta.json` object. | No. |
| `templates/todo-app/index.html` | Todo markup, then a fenced CSS block and `meta.json` content appended. | No. |
| `templates/todo-app/script.js` | Todo logic, then fenced markdown and another `meta.json`. | No. |

### 3.3 Data shapes in the sample

The sample contains **three competing manifests**, which is its biggest structural problem:

```jsonc
// templates.json
{
  "version": 1,
  "updatedAt": "2026-01-15T00:00:00Z",
  "templates": [{
    "id": "landing-page",
    "name": "Landing Page",
    "description": "...",
    "icon": "🚀",
    "tags": ["beginner", "html", "css"],
    "path": "templates/landing-page/",
    "preview": "templates/landing-page/preview.png",
    "files": ["index.html", "style.css", "script.js"],
    "difficulty": "beginner",
    "estimatedMinutes": 5
  }]
}
```

```jsonc
// templates/<id>/meta.json
{
  "id": "calculator",
  "entry": "index.html",
  "files": {
    "index.html": "<!DOCTYPE html>...",
    "style.css": "body { ... }",
    "script.js": "const ..."
  }
}
```

```js
// scripts/gallery.js — a third manifest
{ id, name, description, icon, tags, difficulty, minutes, accent, kind }

// scripts/preview.js — a fourth source of truth
{ [id]: { html, css, js } }
```

There is no single authoritative record: metadata lives in `templates.json`, `gallery.js`, and `preview.js`; source lives in `meta.json` and `preview.js`; loose files are partly duplicated and partly missing.

### 3.4 Educational vs. functional code

- **Educational content:** the HTML/CSS/JS inside `meta.json` files and the `demos` object. These are the small apps a learner would read and adapt. They are worth mining for ideas, not copying verbatim.
- **Functional shell:** `index.html`, `styles/*.css`, `scripts/gallery.js`, and `scripts/preview.js`. This is demo infrastructure. It should be rebuilt with the site’s components, tokens, labels, and accessibility rules.
- **Mixed/contaminated files:** `templates/landing-page/script.js`, `templates/todo-app/index.html`, and `templates/todo-app/script.js` blend source code with markdown fences and other `meta.json` content. They are not valid standalone files and must not be treated as a file layout model.

### 3.5 Defects and hazards to avoid

1. **Invalid JSON** in `templates/landing-page/meta.json` (extra content after the object).
2. **Missing files** referenced by `templates.json`: `preview.png`, `style.css`, and several `index.html` files.
3. **Three/four sources of truth** for metadata and source code.
4. **Arabic-only UI** and English-only metadata; no en/fr/ar structure.
5. **Iframe sandbox includes `allow-same-origin` together with `allow-scripts`**, which weakens isolation. Do not copy this combination.
6. **`localStorage` in the todo demo** will fail in a sandboxed opaque-origin iframe. Either use in-memory state or explicitly allow same-origin (not recommended).
7. **`URL.createObjectURL` + manual revocation** adds lifecycle complexity; `srcdoc` is simpler for small documents.
8. **No focus management**: the modal has `aria-modal` and `aria-labelledby`, but no focus trap, no focus restore, and no initial focus.
9. **Tabs are incomplete**: `role="tablist"` but no `role="tab"`, `aria-selected`, `aria-controls`, roving `tabindex`, or arrow-key handling.
10. **`aria-live="polite"` on the code `<pre>`** would announce the entire file on every tab change. Avoid.
11. **Sort is broken**: “newest” does nothing; “difficulty” sorts alphabetically (`advanced` before `beginner`); “az” uses Arabic collation only.
12. **Hard-coded counts** (`٥`) and filter chips that do not reflect data changes.
13. **No reduced-motion branch** for card stagger/dialog animation.
14. **Inline `style` with per-card accent hex** and animation delays; not token-based.
15. **`innerHTML` with template strings** for cards; risky if content ever becomes untrusted. Prefer DOM construction or safe rendering.
16. **No static-site parity**: this is a standalone gallery, not integrated with the React/Jinja content pipeline.

### 3.6 What is worth keeping

- The **interaction concept**: card → preview + source in one modal.
- The **file-tab concept**: `index.html`, `style.css`, `script.js`.
- The **filter concept**: search + difficulty chips + result count + empty state.
- The **self-contained template idea**: each demo is a tiny, complete app.
- The **per-template `entry` + `files` map** as the seed of a real data model — but normalized, typed, localized, and validated.

Discard the sample’s layout, styling, filenames, manifests, theme keys (`dev-code-theme` vs the site’s `dcr-theme`), and duplicated source.

---

## 4. Proposed data model

### 4.1 Type shape

Add a dedicated module, not another array inside `content.ts`.

```ts
// src/templates/index.ts (illustrative, not production code)
import type { Locale } from '../content';

export type TemplateDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type TemplateFile = {
  /** File name only: "index.html", "style.css", "script.js". No paths. */
  name: string;
  /** Used by the code viewer and highlighter. */
  language: 'html' | 'css' | 'js';
  /** Exact source, no markdown fences, no escaped newlines. */
  source: string;
};

export type TemplateTone = 'primary' | 'accent' | 'warm' | 'neutral';

export type Template = {
  /** Stable kebab-case id; used in test ids and optional deep links. */
  id: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  /** Stable English tag keys; display labels come from refinements.ts. */
  tags: string[];
  difficulty: TemplateDifficulty;
  minutes: number;
  tone: TemplateTone;
  /** Must exist in files. The preview entry point. */
  entry: string;
  /** Entry first, then supporting files. */
  files: TemplateFile[];
  /** Optional site-owned poster; CSS fallback when absent. */
  previewImage?: string;
  /** Optional short "what to notice" note per locale. */
  note?: Record<Locale, string>;
};

export const templates: Template[] = [/* ... */];
```

Design notes:

- **`files` is an array, not an object.** Order is meaningful (entry first), duplicate names are impossible, and the viewer gets a stable tab order.
- **`tags` are stable keys**, not localized strings. Add `templateTagLabel(tag, locale)` next to `lessonTags` in `refinements.ts`. This keeps filtering identical across locales.
- **`difficulty` reuses the lesson enum** so `ui.beginner` / `ui.intermediate` / `ui.advanced` can be reused.
- **`minutes` reuses `ui.minutes`**.
- **`tone` maps to site tokens**, not raw hex. The sample’s arbitrary accent colors are replaced by `primary`, `accent`, `warm` (apricot), and `neutral`; each maps to a CSS variable in both React and static CSS.
- **`previewImage` is optional.** v1 cards should use a CSS poster (tone gradient + file badges + icon) so no screenshot assets are required. A real image can be added later without changing the model.
- **No `path` or `preview` URL.** The data is bundled, not fetched from a folder.
- **No `kind`.** The preview is assembled from real files, not a hard-coded demo map.

### 4.2 Example record

```ts
{
  id: 'todo-app',
  name: t('Todo list', 'Liste de tâches', 'قائمة المهام'),
  description: t(
    'Add, complete, and remove tasks with a small, keyboard-friendly interface.',
    'Ajoutez, terminez et supprimez des tâches avec une petite interface accessible au clavier.',
    'أضف المهام وأكملها واحذفها بواجهة صغيرة تعمل بلوحة المفاتيح.'
  ),
  tags: ['html', 'css', 'javascript', 'forms', 'dom'],
  difficulty: 'Beginner',
  minutes: 10,
  tone: 'primary',
  entry: 'index.html',
  files: [
    { name: 'index.html', language: 'html', source: '<!doctype html>...' },
    { name: 'style.css', language: 'css', source: '...' },
    { name: 'script.js', language: 'js', source: '...' },
  ],
}
```

### 4.3 Authoring rules

1. **Self-contained.** No external fonts, images, scripts, stylesheets, or `fetch`.
2. **Entry file is a complete document** with `<html lang="..." dir="...">` or a fragment that the assembler can wrap. Declare direction deliberately; do not rely on the site locale.
3. **Link files explicitly** from the entry (`<link rel="stylesheet" href="style.css">`, `<script src="script.js"></script>`). Validation requires every non-entry file to be referenced.
4. **No storage or network APIs** (`localStorage`, `sessionStorage`, `document.cookie`, `fetch`, `XMLHttpRequest`, `WebSocket`). The preview has an opaque origin; persistence belongs in lessons.
5. **No `window.open`, top navigation, downloads, or modals.** The sandbox does not grant those capabilities.
6. **Accessible demo markup**: labels, buttons, focus styles, logical order. Templates are teaching material.
7. **Small**: each file ≤ 40 KB; total template ≤ 80 KB uncompressed. Prefer 4–12 KB.
8. **No build step**: plain HTML/CSS/JS only. No JSX, TypeScript, preprocessors, or npm imports inside template source.
9. **English code comments and identifiers**; visible demo copy may be English or Arabic, but must be consistent within a template. Metadata is localized separately.
10. **No copyrighted third-party code or assets.** All templates are original and covered by the site’s existing license/copyright policy.

### 4.4 Validation rules

Add validation in two places:

- **React/TypeScript:** the type system plus a small `assertTemplates()` development check (unique ids, entry present, no duplicate file names, size caps). Keep it dev-only if it adds runtime weight.
- **Static build:** `build.py` must fail the build with a clear message when any rule is broken. Extend `validate_content()` alongside the existing project checks.

Required checks:

| Check | Failure message |
|-------|-----------------|
| Unique `id`, kebab-case | `Template id must be unique and kebab-case: ...` |
| Localized `name` and `description` for en/fr/ar | `Template <id>: missing <locale> name/description` |
| `difficulty` in enum | `Template <id>: invalid difficulty` |
| `minutes` positive integer ≤ 120 | `Template <id>: invalid minutes` |
| `tags` non-empty and in the allowed set | `Template <id>: unknown tag` |
| `entry` exists in `files` | `Template <id>: entry file missing` |
| File names unique, basename only, allowed extensions | `Template <id>: invalid file name` |
| Every non-entry file referenced by the entry | `Template <id>: unreferenced file` |
| No external URLs in `src`/`href` | `Template <id>: external asset` |
| No banned APIs | `Template <id>: banned API` |
| Per-file and total size caps | `Template <id>: file too large` |

### 4.5 Why not the alternatives

| Alternative | Why not |
|-------------|---------|
| Add templates to `content.ts` | Bloats the lesson model, couples unrelated content, and makes the static export harder to reason about. |
| JSON files in `public/templates/` fetched at runtime | Adds loading/error states, breaks offline/static simplicity, and duplicates the export path. |
| Per-template `meta.json` only | Works for a standalone gallery but not for a typed React build without a loader/codegen step. |
| Markdown/front-matter | Awkward for three distinct source files and syntax highlighting. |
| `import.meta.glob` | Vite-specific and complicates the Python export; unnecessary for 6–8 templates. |
| Hard-coded demos in the preview script | The sample’s core mistake: source and metadata drift immediately. |

For more than ~15 templates, revisit: move source to JSON or a content directory and generate the typed registry at build time. v1 does not need that complexity.

---

## 5. Proposed UI/UX

### 5.1 Placement and page flow

Keep the existing four project briefs unchanged. After the brief grid, add:

```text
Projects page
├── Page header (existing)
├── Project briefs grid (existing, 4 cards)
└── Ready-made Templates  ← new section, id="templates"
    ├── Section header + intro
    ├── Search / difficulty / topic controls
    ├── Result count + clear
    ├── Template grid
    └── Empty state
```

- Add a quiet in-page link near the top of the Projects page: “Jump to ready-made templates” → `#templates`. Use a plain anchor, not `AppLink` (it is a same-page hash, not a route).
- `#templates` gets `scroll-margin-top: 88px` so the sticky header does not cover the heading.
- Do **not** add a top-level nav item in v1. The Projects nav item already represents this area. If the section grows beyond ~12 templates or needs its own filters/URL state, promote it to `/templates` later.

### 5.2 Section header and controls

- Eyebrow: `labels.templates.eyebrow` — e.g. “START FROM A WORKING EXAMPLE”.
- `h2`: `labels.templates.title` — “Ready-made templates”.
- Lead: `labels.templates.intro` — one sentence explaining that each template is a small, complete example you can read and adapt.
- Controls in a card, mirroring the Learn page:
  - Search input with icon, label, and placeholder.
  - Difficulty chips or select: All / Beginner / Intermediate / Advanced.
  - Topic chips: HTML, CSS, JavaScript, Forms, DOM, Layout, Storage (only tags that exist).
  - Result count: “N templates”.
  - Clear button appears only when a filter is active.
- On mobile, controls stack; chips scroll horizontally if needed, but keep them wrapping rather than hiding options.

### 5.3 Template card anatomy

```text
┌──────────────────────────────────────┐
│  Poster (tone gradient, file badges) │
│  [HTML] [CSS] [JS]         01        │
├──────────────────────────────────────┤
│  TEMPLATE / 01                       │
│  Todo list                           │
│  Add, complete, and remove tasks…    │
│  [Beginner] [10 min] [3 files]       │
│  #html #css #javascript #dom         │
│  [ Preview ]  [ View source ]        │
└──────────────────────────────────────┘
```

- The card is an `<article>`, not a link. Two real buttons: **Preview** and **View source**. Both open the same dialog; the second selects the code tab first.
- Poster is CSS-only by default: a subtle tone gradient, a large file-type mark, and the file names. No iframe in the card, no screenshot dependency.
- Title and description are localized. Tags are localized display labels derived from stable keys.
- Difficulty and minutes reuse the existing badge/time patterns.
- Hover: existing subtle `translateY(-1px)` and border change; no stagger animation.
- Test ids: `card-template-${id}`, `button-preview-template-${id}`, `button-source-template-${id}`.

### 5.4 Preview dialog

Use a native `<dialog>` in both React and static HTML.

```text
┌──────────────────────────────────────────────────────────────┐
│ TEMPLATE / TODO LIST                              [Close]    │
│ Todo list · Beginner · 10 min · 3 files                      │
├───────────────────────────────┬──────────────────────────────┤
│ Preview                       │ Source                       │
│ ┌───────────────────────────┐ │ [index.html][style.css][js]  │
│ │ sandboxed iframe          │ │ ┌──────────────────────────┐ │
│ │                           │ │ │ tokenized code           │ │
│ │                           │ │ │                          │ │
│ └───────────────────────────┘ │ └──────────────────────────┘ │
│                               │ [Copy file]                  │
└───────────────────────────────┴──────────────────────────────┘
```

- **Desktop (≥ 1024 px):** split view, preview ≈ 58%, source ≈ 42%. Preview pane has a fixed aspect/height; source pane scrolls independently.
- **Tablet/mobile (< 1024 px):** one pane at a time with a segmented control: **Preview** / **Code**. Default to Preview; “View source” opens with Code selected.
- Dialog size: `width: min(1120px, calc(100vw - 32px))`, `height: min(760px, calc(100vh - 32px))`; full-screen on ≤ 767 px.
- Header: eyebrow, title, difficulty, minutes, file count, close button.
- Footer: copy button and optional “Open preview in new tab” (omit in v1; see §13).
- Background: dimmed backdrop; body scroll locked; background content inert (native modal handles this).
- Close: X button, Escape, backdrop click. Restore focus to the trigger.
- If the template fails to assemble, show an inline error in the preview pane and keep the source available.

### 5.5 Responsive behavior

| Width | Layout |
|-------|--------|
| ≥ 1280 px | 3-column template grid; dialog split view |
| 1024–1279 px | 2-column grid; dialog split view |
| 768–1023 px | 2-column grid; dialog stacked with segmented control |
| 480–767 px | 1-column grid; full-screen dialog; segmented control |
| ≤ 479 px | 1-column grid; compact cards; full-screen dialog; controls stacked |

- Cards keep a minimum height so the grid does not jump when descriptions differ.
- Dialog tabs and code header stay visible while the code scrolls.
- The preview iframe fills its pane and gets a `min-height` so it is usable on small screens.
- No horizontal page scroll at 320 px.

### 5.6 States

- **Default:** all templates, count visible.
- **Filtered:** matching cards, count updates, clear button visible.
- **Empty:** friendly message, “Clear filters” button, no broken layout.
- **Loading:** not needed for bundled data; the dialog may show a brief “Preparing preview…” state while the iframe loads.
- **Preview error:** message + “View source” action.
- **No JavaScript (static):** all cards and metadata render; a `<noscript>` note explains that preview and source tabs need JavaScript. Filters are hidden or non-functional without JS; do not pretend otherwise.

### 5.7 Labels and i18n keys

Add a `templates` group to `labels` per locale (page-specific), and reuse generic `ui` keys where possible.

Suggested keys:

```ts
labels[locale].templates = {
  eyebrow, title, intro,
  searchLabel, searchPlaceholder,
  difficultyLabel, allDifficulties,
  topicLabel, allTopics,
  resultOne, resultMany,        // or a function; keep JSON-serializable for export
  emptyTitle, emptyBody, clear,
  preview, viewSource, close,
  previewTab, codeTab,
  copy, copied,
  fileCount,                   // e.g. "3 files"
  previewError,
  noScript,
  jumpLink,
}
```

- Reuse `ui.beginner`, `ui.intermediate`, `ui.advanced`, `ui.minutes`, `ui.search`, `ui.clear`, `ui.empty` where the wording fits.
- Avoid functions in `labels` unless the export script handles them like `aboutDetail`. Prefer precomputed strings or simple singular/plural keys.
- Template metadata (`name`, `description`, optional `note`) is localized in the data module, not in `labels`.
- Tag labels: `templateTagLabel(tag, locale)` in `refinements.ts`, with a fallback to the raw key.
- Test all three locales for text expansion; French and Arabic strings are often longer.

---

## 6. Preview mechanism

### 6.1 Document assembly

The preview is a full HTML document built from the template’s `files`:

1. Start with the `entry` file source.
2. If it is a fragment (no `<html`), wrap it in `<!doctype html><html lang="en" dir="ltr"><head>...</head><body>...</body></html>`.
3. Inject a CSP `<meta>` as the first child of `<head>`.
4. Replace local stylesheet links with inline `<style data-file="...">` blocks.
5. Replace local script tags with inline `<script data-file="...">` blocks.
6. Escape `</script` in JS source and `</style` in CSS source before insertion.
7. Leave any other markup untouched.
8. Set the result as the iframe’s `srcdoc`.

The same algorithm is implemented once in TypeScript for React and once in `site.js` for the static site. Keep it small and deterministic; do not use a bundler or a template engine for this.

Validation guarantees that every referenced file exists and that no external URLs are present. If a reference is missing, the assembler should fail loudly in development and show the preview error state in production.

### 6.2 Sandbox and CSP

```html
<iframe
  title="Preview: Todo list"
  sandbox="allow-scripts allow-forms"
  referrerpolicy="no-referrer"
  loading="lazy"
  srcdoc="..."
></iframe>
```

CSP injected into the preview document:

```text
default-src 'none';
img-src data:;
style-src 'unsafe-inline';
script-src 'unsafe-inline';
font-src data:;
form-action 'none';
base-uri 'none';
```

Rules:

- **Never add `allow-same-origin`.** Without it, the preview has an opaque origin and cannot read the parent page, cookies, or storage.
- **No `allow-top-navigation`, `allow-popups`, `allow-modals`, or `allow-downloads`.**
- `allow-forms` is present so form-based demos can run their submit handlers. CSP `form-action 'none'` prevents actual navigation.
- `allow-scripts` is required for interactive demos. The templates are curated and validated; the sandbox is still the security boundary.
- No network: CSP blocks external requests. Templates must be self-contained.
- No `localStorage`: an opaque-origin iframe throws on access. Author templates with in-memory state. If a future template truly needs persistence, it must be redesigned, not granted same-origin.
- The iframe must have a localized `title`; it is interactive content, not decorative.
- Do not put the iframe inside a `view-transition-name` element.

### 6.3 Lifecycle

- **Closed:** no iframe in the DOM, or an iframe with `srcdoc=""`. Prefer not mounting it at all.
- **Opening:** assemble the document, mount the iframe, show a “Preparing preview…” state until `load` fires (or a short timeout).
- **Switching templates:** unmount the old iframe, assemble the new one, reset the active code tab to `entry`.
- **Closing:** unmount the iframe, clear `srcdoc`, restore focus, unlock body scroll.
- **Reopening:** rebuild from source; do not reuse a stale document.
- **Tab switching:** does not reload the preview; it only changes the code pane.
- **One iframe at a time.** No card thumbnails use iframes.

### 6.4 Failure modes

| Failure | Behavior |
|---------|----------|
| Missing entry file | Validation should prevent it; dialog shows an error and source. |
| Unreferenced file | Validation error; do not silently append. |
| External URL | Validation error; preview CSP would block it anyway. |
| Script error inside preview | Iframe shows the demo’s own error; the site is unaffected. |
| `srcdoc` too large | Show an error; enforce size caps. |
| Browser blocks `srcdoc` | Fallback message + source; no blank dialog. |

### 6.5 Why not the alternatives

| Alternative | Why not |
|-------------|---------|
| Blob URL (`URL.createObjectURL`) | Works, but adds revocation/lifecycle complexity and can confuse static link validation. `srcdoc` is enough for small documents. |
| Shadow DOM injection | Leaks styles/scripts into the page and does not isolate scripts. |
| `dangerouslySetInnerHTML` | Executes in the site origin; unacceptable for demo code. |
| Separate static pages per template | More routes, more build output, and a full page reload for every preview. |
| `allow-same-origin` | Weakens the sandbox and exposes storage/cookies; not needed. |

---

## 7. Code viewer

### 7.1 Structure

- Tabs are generated from `template.files`, entry first.
- Each tab shows the filename and a small language mark (HTML/CSS/JS).
- Active tab state is local to the dialog; reset to `entry` on open.
- Header row: file icon, filename, language label, copy button.
- Body: `<pre dir="ltr" tabindex="0" aria-label="Source code: index.html"><code>...</code></pre>`.
- The code pane scrolls independently; the header stays visible.
- Only the active file is rendered. Do not render all files and hide them with CSS.

### 7.2 Highlighting

- Reuse `tokenizeCode()` and the existing `syntax-*` classes. Do not add Prism, Shiki, Highlight.js, CodeMirror, or Monaco.
- Extend the React tokenizer to match the static `highlight_code()` pattern for CSS properties (`display`, `grid`, `flex`, `color`, `padding`, `margin`, `width`, `height`) so React and static output look the same.
- Keep the `plain` class for unmatched text.
- Preserve whitespace exactly: `white-space: pre`, no trimming, no `\n` normalization beyond the source authoring rules.
- Render tokens as React spans / Jinja `highlight` output; never inject source as HTML.

### 7.3 Copy

- Copy the **raw source** of the active file, not the rendered text with line numbers or tokens.
- Use `navigator.clipboard.writeText` with the existing textarea fallback.
- Show `Copied` for ~1.5 s in a `role="status"` / `aria-live="polite"` element.
- The button label includes the filename for screen readers: “Copy index.html”.

### 7.4 Tabs accessibility

- `role="tablist"` on the tab container.
- Each tab: `role="tab"`, `aria-selected`, `aria-controls`, `id`, and `tabindex` (`0` for active, `-1` for others).
- Each panel: `role="tabpanel"`, `aria-labelledby`, `tabindex="0"` if scrollable.
- Keyboard: `ArrowLeft`/`ArrowRight` move between tabs; `Home`/`End` jump to first/last; activation on focus for a small tab set.
- In RTL, arrow keys still follow the visual order of the tab list; do not invert them blindly.

### 7.5 RTL and long files

- Code pane is always `dir="ltr"` and `text-align: left`, even in Arabic UI.
- Filenames are LTR; the surrounding header can be RTL.
- No line numbers in v1. If added later, use a CSS gutter or a separate non-selectable column; copying must still use raw source.
- Files over the cap are rejected by validation. If a file is still long, the pane scrolls; do not collapse or truncate source silently.

---

## 8. Static-site parity

### 8.1 Export

Extend `scripts/export-static-content.ts`:

```ts
import { templates } from '../src/templates';

const data = {
  // ...existing fields
  templates,
};
```

- The export script already imports `ui` and `labels`; add `templates` and any new tag labels.
- Keep the output shape identical to the React type. Do not precompute preview documents; assemble them in the browser.
- If `labels.templates` contains functions, handle them the same way as `aboutDetail` or avoid functions entirely.

### 8.2 Jinja template

- Add `static_site/templates/partials/templates.html`.
- Include it from `projects.html` after the project grid:

```jinja
{% include "partials/templates.html" %}
```

- The partial renders:
  - Section header and intro.
  - Filter controls with `data-template-search`, `data-template-difficulty`, `data-template-tag`, `data-template-clear`, `data-template-count`, `data-template-empty`.
  - Card grid; each card has `data-template-card`, `data-template-id`, `data-template-search` (localized haystack), `data-template-difficulty`, `data-template-tags`.
  - One native `<dialog>` with preview/code panes and tab container.
  - A JSON island:

```html
<script type="application/json" id="template-data">
  {{ data.templates | tojson }}
</script>
```

- `tojson` escapes `<`, `>`, and `&`, so the source strings cannot break out of the script element.
- Do **not** render hidden `<template>` elements containing raw source HTML: `build.py`’s `LocalLinkCollector` parses HTML files and would see links inside those templates, causing false link-validation failures. The JSON island is parsed as script data, not markup.
- No-JS baseline: cards, titles, descriptions, tags, and metadata are server-rendered. Preview/source/filters require JS. Add a `<noscript>` note.

### 8.3 Build validation

Extend `static_site/build.py`:

- Add `REQUIRED_TEMPLATE_FIELDS` and `validate_templates(data)`.
- Validate the same rules as §4.4: unique IDs, localized fields, entry in files, allowed extensions, no paths, no external URLs, no banned APIs, size caps, referenced files.
- Add `templates` to the render context (it is already inside `data`, but an explicit variable is convenient).
- Do **not** add a new route in v1. `PAGE_ROUTES` stays unchanged; `localized_routes` stays unchanged. The section lives inside `/projects`.
- `validate_generated_links()` should continue to pass. The JSON island is script data; the dialog markup contains no external links. If an “open in new tab” link is added later, it must not point to a missing local file.

### 8.4 Static JavaScript

Extend `static_site/static/site.js` with a guarded controller:

```js
const gallery = document.querySelector('[data-template-gallery]');
if (gallery) {
  // parse #template-data once
  // render/filter cards
  // open/close native dialog
  // assemble srcdoc
  // tabs + copy
}
```

- Use the same selectors and behavior as React.
- Parse the JSON island lazily on first dialog open, not at page load, to keep initial work small.
- Use `textContent`/DOM construction for labels and metadata; never `innerHTML` with template data.
- Keep the existing IIFE and feature guards; do not rewrite unrelated controllers.
- If `site.js` grows beyond ~350 lines, split the template controller into `templates.js` and add a `{% block scripts %}` to `base.html` in a later phase. v1 keeps one file to avoid changing the base layout.

### 8.5 Static CSS

Add template styles to `static_site/static/site.css`:

- `.template-grid`, `.template-card`, `.template-poster`, `.template-card-body`, `.template-actions`, `.template-controls`.
- `.template-dialog`, `.template-dialog-header`, `.template-dialog-body`, `.template-preview-pane`, `.template-code-pane`, `.template-segmented`, `.template-tabs`.
- Use existing tokens (`--surface`, `--line`, `--soft`, `--green`, `--apricot`, `--code`, `--code-text`) and existing radius/shadow conventions.
- Mirror the React layout at the same breakpoints (1279 / 1023 / 767).
- Add `#templates { scroll-margin-top: 88px; }`.
- Dark mode must work through the existing `.dark` class.

### 8.6 React parity

- Add the section to `ProjectsPage` in `src/App.tsx` (or import a `<TemplateGallery />` component and render it there).
- Use the same labels and selectors.
- Keep the existing project briefs untouched.
- Use `<dialog>` with `showModal()` in an effect; static uses the same native API.
- Reuse `.code-box` / `.code-top` styles for the code pane so the visual language matches lessons.
- Add `TemplateGallery` test ids matching the static `data-*` hooks where practical.

### 8.7 Delivery risk

`static_site/` is gitignored and untracked (`.gitignore:74`). Confirm whether:

1. The static publisher is intentionally local-only and should be regenerated from another source, or
2. The ignore rule should be revised so static parity changes are reviewable.

Do not change `.gitignore` or commit generated output as part of this plan without explicit approval.

---

## 9. Motion and accessibility

### 9.1 Motion

- Use the existing tokens; do not introduce new durations.
- Card hover: existing 180 ms transform/border transition; no new animation.
- Dialog enter: backdrop opacity `--motion-dur-fast`, panel opacity + `translateY(8px)` over `--motion-dur` with `--motion-ease-out`.
- Dialog exit: 120 ms opacity; do not wait for a long animation before restoring focus.
- No stagger on the template grid.
- Do not animate iframe contents, code text, or tab panels.
- Reduced motion: `shared/motion.css` already zeroes durations and disables listed animations. Ensure new dialog/panel classes either use the tokens or are added to the reduced-motion `animation: none` list.
- Static `html { scroll-behavior: smooth; }` is already overridden under reduced motion in `motion.css`; keep the `#templates` anchor usable either way.
- Do not add `view-transition-name` to the dialog, preview, code, or tabs. Phase 2b is not started.

### 9.2 Dialog accessibility

- Native `<dialog>` + `showModal()` provides top-layer rendering, focus containment, and Escape handling in modern browsers.
- Add `aria-labelledby` pointing to the dialog title and `aria-describedby` pointing to the summary line.
- Move focus into the dialog on open: focus the dialog container (`tabindex="-1"`) so the title is announced, or the close button if that is clearer. Do not leave focus on the trigger.
- Restore focus to the button that opened the dialog on close.
- Close on `cancel` (Escape) and on backdrop click (`event.target === dialog`).
- Lock body scroll while open; restore the previous value.
- Do not rely on `aria-hidden` alone for the background; native modal semantics handle inertness. If a custom fallback is used, add `inert` to the app shell.
- Keep the close button reachable at all widths; it must not scroll away with the content.

### 9.3 Tabs, filters, and status

- Tabs: full ARIA tab pattern and keyboard support (§7.4).
- Filter chips: `<button type="button" aria-pressed="...">`; clear button appears only when active.
- Result count: `aria-live="polite"` so filtering is announced without interrupting typing.
- Copy status: `role="status"` / `aria-live="polite"`.
- Preview iframe: localized `title`; no `aria-live` on the code block.
- Search input: visible label or `aria-label`; do not rely on placeholder alone.
- Empty state: heading + explanation + clear action.

### 9.4 Visual and RTL

- Reuse existing contrast-safe tokens. Check code syntax colors on `--code` in both themes.
- Visible focus ring on all interactive elements; do not remove outlines.
- Touch targets ≥ 44 × 44 px on mobile; chips can be smaller visually but need adequate hit area.
- Use logical properties (`margin-inline`, `padding-inline`, `inset-inline`) for dialog headers, tabs, and card actions.
- Close button sits at the inline-end edge.
- Code pane and preview document are independent of the UI direction; code is always LTR, preview declares its own `dir`.
- Test Arabic with mixed English filenames; avoid bidi punctuation around file names.
- Test at 200% zoom and 320 px width; no horizontal page scroll.

### 9.5 Accessibility acceptance checklist

- [ ] Dialog opens, traps focus, closes with Escape/backdrop/X, and restores focus.
- [ ] Tabs work with arrow keys, Home/End, and announce the selected file.
- [ ] Filter chips expose `aria-pressed`; result count is announced.
- [ ] Copy button announces success and copies raw source.
- [ ] Preview iframe has a descriptive title.
- [ ] All controls reachable by keyboard in a logical order.
- [ ] Contrast passes AA in light and dark themes.
- [ ] Reduced motion removes dialog/card animation.
- [ ] en/fr/ar and RTL layouts have no clipped text or overlapping controls.
- [ ] No console errors when opening/closing repeatedly.

---

## 10. Performance budget

### 10.1 Payload and runtime budgets

| Item | Budget | Notes |
|------|--------|-------|
| New runtime dependencies | 0 | No highlighter, dialog, tabs, or icon library. |
| React JS delta | ≤ 15 KB gzip | Components + data + helpers. |
| React CSS delta | ≤ 8 KB gzip | Reuse existing tokens/utilities. |
| Static JS delta | ≤ 10 KB gzip | Controller in `site.js`. |
| Static CSS delta | ≤ 8 KB gzip | New classes in `site.css`. |
| Template metadata (8 templates) | ≤ 6 KB gzip | Localized names/descriptions/tags. |
| Template source total (8) | ≤ 40 KB gzip | ~80 KB uncompressed; enforce per-file caps. |
| Largest single template file | ≤ 40 KB uncompressed | Validation rejects larger. |
| Preview document | ≤ 60 KB | Assembled from source + wrapper. |
| Iframes in DOM | 1 max | Only while the dialog is open. |
| Code files rendered | 1 at a time | No hidden file panes. |
| Projects page LCP regression | ≤ 100 ms | Templates are below the fold. |
| CLS | 0 | Reserve card/dialog dimensions. |
| Lighthouse (Projects, mobile) | Perf ≥ 90, A11y ≥ 95 | Run before release. |

### 10.2 Techniques

- Bundle template source; no runtime fetch in React.
- In static, parse the JSON island lazily on first dialog open.
- Mount the iframe only when the dialog opens; unmount on close.
- Render only the active code file; memoize tokenization per file.
- No preview images above the fold; CSS posters by default.
- No external fonts/images inside templates; CSP blocks them.
- Filter 8 cards synchronously; no debounce needed. If the set grows past ~30, add `useDeferredValue`/debounce.
- Avoid layout reads/writes in scroll or resize handlers.
- Use `content-visibility: auto` on the template section only if it does not break the dialog; test before shipping.
- Measure with production builds, not the dev server.

### 10.3 Measurement plan

- Run `pnpm --filter @workspace/dev-code-resources run build` and serve the production build.
- Run Lighthouse on `/projects` at mobile and desktop; record LCP, CLS, INP, and total bytes.
- Compare against the pre-change baseline.
- Run the static `build:pages` output through the same checks.
- Test on a throttled connection and a mid-range mobile device if available.
- Verify no network requests from the preview iframe in DevTools.

---

## 11. File/folder layout

### 11.1 Proposed tree

```text
artifacts/dev-code-resources/
├── src/
│   ├── templates/
│   │   ├── index.ts                 # Template type, registry, helpers
│   │   ├── tags.ts                  # allowed tag keys (or keep in refinements)
│   │   └── data/
│   │       ├── landing-page.ts
│   │       ├── todo-app.ts
│   │       ├── calculator.ts
│   │       ├── form-validation.ts
│   │       ├── gallery.ts
│   │       └── profile-card.ts
│   ├── components/
│   │   └── templates/
│   │       ├── template-gallery.tsx
│   │       ├── template-card.tsx
│   │       ├── template-dialog.tsx
│   │       └── template-code-viewer.tsx
│   ├── refinements.ts               # labels + templateTagLabel + tokenizer parity
│   └── App.tsx                      # render <TemplateGallery /> in ProjectsPage
├── static_site/
│   ├── templates/
│   │   ├── projects.html            # include the partial
│   │   └── partials/
│   │       └── templates.html
│   ├── static/
│   │   ├── site.js                  # template controller
│   │   └── site.css                 # template styles
│   └── build.py                     # validation + context
├── scripts/
│   └── export-static-content.ts     # add templates to the snapshot
├── shared/
│   └── motion.css                   # unchanged; reuse tokens
└── docs/
    └── templates-section-plan.md    # this file
```

### 11.2 Layout rules

- **One registry, many data files.** `src/templates/index.ts` exports the type, the tag allow-list, and the `templates` array assembled from `data/*.ts`. If the registry stays under ~400 lines, a single `src/templates.ts` is also acceptable; split when it grows.
- **Component folder, not page file.** Keep the gallery, card, dialog, and code viewer separate so `App.tsx` only mounts the section.
- **No new shared CSS package.** React styles go in `src/index.css` (or a co-located CSS file imported by the component if the build supports it); static styles go in `site.css`. The two token systems are different; forcing one shared file would add complexity.
- **Reuse `shared/motion.css`.** Do not duplicate motion tokens.
- **Static partial.** `partials/templates.html` keeps `projects.html` readable and makes the section reusable if it moves to `/templates` later.
- **Reference folder.** `Tmplates-exmple/` is outside the app and not part of the build. Do not import from it. If it is kept, rename it to `templates-examples/` in a separate cleanup and mark it read-only reference material; do not ship it.
- **No `public/templates/` source folder in v1.** Bundling avoids fetch/loading states and keeps the static JSON as the only delivery path.
- **`static_site/` is gitignored.** Confirm the tracking policy before implementation. If it stays untracked, document how the static changes are delivered and reviewed.

### 11.3 Naming conventions

- Template IDs: kebab-case, stable (`landing-page`, `todo-app`, `form-validation`).
- File names inside a template: `index.html`, `style.css`, `script.js`; no paths.
- Data files: one per template, named after the ID.
- CSS classes: `template-*` prefix; reuse `card`, `code-box`, `badge`, `tag`, `btn-*` where appropriate.
- Test hooks: `data-testid` in React and `data-template-*` in static, aligned where practical.
- Labels: `labels[locale].templates.*` for section chrome; `ui.*` for generic terms.
- Tag keys: lowercase (`html`, `css`, `javascript`, `forms`, `dom`, `layout`, `storage`).

---

## 12. Implementation phases

> These are future implementation phases. This plan itself does not write production code.

### Phase 0 — Scope and content sign-off (0.5 day)

- Choose the v1 template list (recommend 6: landing page, todo list, calculator, form validation, image gallery, profile card).
- Confirm authorship/licensing and whether templates are original site content.
- Confirm `static_site/` tracking policy.
- Confirm preview language policy (English demo copy vs. localized demo copy).
- Acceptance: approved list, data contract, and static delivery decision.

### Phase 1 — Data model and validation (1 day)

- Add `src/templates/` types, registry, tag allow-list, and 2 seed templates.
- Add localized labels and `templateTagLabel()`.
- Extend `scripts/export-static-content.ts`.
- Extend `build.py` validation and context.
- Acceptance: `typecheck` passes; export contains templates; `build.py` rejects a deliberately broken fixture; no React UI yet.

### Phase 2 — React gallery (1–1.5 days)

- Add `<TemplateGallery />` to `ProjectsPage`.
- Build the section header, controls, cards, empty state, and responsive grid.
- Add search/difficulty/topic filtering and result count.
- Acceptance: all templates render at 1440/1024/768/390; en/fr/ar; keyboard filter controls; no layout shift.

### Phase 3 — Preview dialog and code viewer (1.5–2 days)

- Implement the native `<dialog>`, focus management, scroll lock, and close paths.
- Implement `srcdoc` assembly, sandbox/CSP, and iframe lifecycle.
- Implement file tabs, tokenized code, copy, and status announcements.
- Acceptance: preview runs offline; no console errors; Escape/backdrop/X close; focus restores; tabs work by keyboard; reduced motion is respected.

### Phase 4 — Static parity (1–1.5 days)

- Add `partials/templates.html`, include it from `projects.html`.
- Add the JSON island and no-JS note.
- Add the guarded controller to `site.js`.
- Add matching styles to `site.css`.
- Acceptance: static `/projects` matches React content and behavior; `build:pages` succeeds; generated link validation passes; no-JS metadata is visible.

### Phase 5 — Hardening (1 day)

- RTL pass in Arabic; 320 px and 200% zoom.
- Contrast, focus, touch targets, and screen-reader labels.
- Performance budget measurement and Lighthouse.
- Cross-browser check (Chromium, Firefox, WebKit if available).
- Acceptance: budgets met; a11y checklist complete; no regressions in existing pages.

### Phase 6 — Documentation and release (0.5 day)

- Document the template authoring rules and validation commands.
- Add a short note to the transition plan or a new docs page about dialog/preview isolation.
- Final verification:
  - `pnpm --filter @workspace/dev-code-resources run typecheck`
  - `PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run build`
  - `PATH=/tmp/opencode/uvbin:$PATH pnpm --filter @workspace/dev-code-resources run build:pages -- --base-path /devcode/ --site-url https://achrafayaou.github.io`
- Acceptance: all commands exit 0; the static preview URL renders the section.

### Phase ordering rationale

Data first, then React UI, then the isolated preview, then static parity, then hardening. This order keeps the content contract stable and avoids duplicating UI work before the data shape is proven.

---

## 13. Out of scope

- Live code editing, a console, or an in-browser runner.
- Downloading a template as a ZIP or copying all files at once.
- User accounts, submissions, ratings, comments, or a backend.
- A CMS or admin UI for templates.
- Search-engine indexing of template source or a dedicated search index for templates.
- A new top-level `/templates` route or nav item in v1 (revisit after the section proves useful).
- Third-party editors/highlighters (CodeMirror, Monaco, Prism, Shiki, Highlight.js).
- External assets, remote iframes, analytics, or tracking inside templates.
- LocalStorage/cookie persistence inside preview templates.
- View Transitions Phase 2b; do not add `view-transition-name` to the dialog, preview, code, or tabs.
- Changing the existing project briefs, lesson pages, header, footer, navigation, or copyright.
- Modifying `.gitignore` or committing generated static output without approval.
- Reworking `static_site/` into a tracked package in this plan.

---

## 14. Open questions

Each question has a recommended default so implementation can proceed if no answer arrives.

1. **Template count and list.** Default: six — landing page, todo list, calculator, form validation, image gallery, profile card. Confirm the final set and whether any sample template is dropped.
2. **Demo copy language.** Default: English source comments/identifiers; visible demo copy may be English or Arabic, but each template is internally consistent. Metadata is localized in en/fr/ar. Confirm whether every demo must be Arabic-first.
3. **Download/export.** Default: no download or ZIP in v1. Confirm if “Download files” is a must-have.
4. **Editable preview.** Default: no editing; the preview is read-only. Confirm if a “try editing” mode is expected.
5. **Source without JavaScript.** Default: metadata renders server-side; preview/source tabs require JS. Confirm whether raw source files must be linkable without JS.
6. **Deep links.** Default: no per-template URL in v1. Confirm if `?template=<id>` or `#template-<id>` share links are required.
7. **Poster images.** Default: CSS-only posters; optional `previewImage` later. Confirm if real screenshots are required for launch.
8. **Persistence in demos.** Default: in-memory only; no `localStorage` in preview templates. Confirm if a persistence demo is required (it would need a different isolation approach).
9. **Static tracking.** `static_site/` is gitignored. Default: keep the current policy and document the delivery path; do not change `.gitignore` in this work. Confirm how static changes are reviewed.
10. **Licensing/copyright.** Default: all templates are original site content under the existing project terms. Confirm whether a per-template license note is required.
11. **Route promotion.** Default: stay on `/projects` for v1. Confirm the threshold (template count or feature growth) for promoting to `/templates`.
12. **Tag vocabulary.** Default: `html`, `css`, `javascript`, `forms`, `dom`, `layout`, `storage`. Confirm if topic tags should mirror the lesson categories (`HTML`, `CSS`, `JavaScript`, `SVG`, `Web Fundamentals`) instead.

---

## Appendix A — Sample-to-plan mapping

| Sample idea | Plan treatment |
|-------------|----------------|
| `templates.json` manifest | Replaced by typed `src/templates/` registry + export snapshot. |
| `meta.json` `{id, entry, files}` | Kept as the conceptual seed; normalized to `files[]` with `language`. |
| `gallery.js` hard-coded metadata | Removed; metadata lives in the registry. |
| `preview.js` hard-coded `demos` | Removed; preview assembled from real files. |
| Card → modal with preview + code | Kept, rebuilt as an accessible native dialog. |
| File tabs | Kept, with full ARIA tab behavior. |
| Search + difficulty chips + count | Kept, extended with topic chips and localized labels. |
| Sort control | Dropped in v1 (sample implementation was incorrect). |
| Blob URL preview | Replaced by `srcdoc` for simpler lifecycle. |
| `allow-same-origin` sandbox | Removed; opaque-origin sandbox only. |
| Arabic-only UI | Replaced by en/fr/ar labels and RTL-aware layout. |
| Per-card accent hex | Replaced by token-based `tone` values. |
| Standalone gallery page | Integrated into the Projects page and static pipeline. |

## Appendix B — Acceptance snapshot

A release is ready when:

- The Projects page shows the four existing briefs unchanged, followed by the templates section.
- Every template card renders in en/fr/ar with localized metadata and stable tag labels.
- Search, difficulty, and topic filters update the count and empty state correctly.
- Preview opens in a sandboxed iframe with no network requests and no same-origin access.
- Source tabs show the correct file, highlight consistently with lesson code, and copy raw source.
- The dialog is keyboard-complete, focus-safe, and reduced-motion-safe.
- The static `/projects` page matches the React page in content and behavior.
- `typecheck`, `build`, and `build:pages` exit 0.
- The payload and Lighthouse budgets in §10 are met.
