# Template authoring — Ready-made Templates

This document explains how to add a new ready-made template to the Projects page.
The section exists in both the React app (`src/`) and the static site
(`static_site/`); both are driven by the same `templates` data.

## File layout

Each template lives in its own file under `src/templates/data/`:

```
src/templates/
  index.ts            # registry: imports every data file and assembles `templates`
  tags.ts             # TEMPLATE_TAG_LABELS (shared label map, en/fr/ar)
  types.ts            # Template, TemplateFile, ALLOWED_TAGS, TemplateDifficulty
  validate.ts         # assertTemplates() — runs in dev only
  data/
    landing-page.ts   # one file per template, named after its kebab-case id
    todo-app.ts
    calculator.ts
```

A data file exports a `Template` object (see `types.ts`):

```ts
import type { Template } from '../types';

const t = (en: string, fr: string, ar: string) => ({ en, fr, ar }) as const;

const myTemplate: Template = {
  id: 'my-template',             // kebab-case, unique
  name: t('Name', 'Nom', 'اسم'),
  description: t('One-line summary.', 'Résumé.', 'ملخص.'),
  tags: ['html', 'css'],         // subset of ALLOWED_TAGS
  difficulty: 'Beginner',        // 'Beginner' | 'Intermediate' | 'Advanced'
  minutes: 10,                   // integer 1..120
  tone: 'primary',               // 'primary' | 'accent' | 'warm' | 'neutral'
  entry: 'index.html',           // must exist in `files`
  files: [                       // entry first
    { name: 'index.html', language: 'html', source: '...' },
    { name: 'style.css',  language: 'css',  source: '...' },
    { name: 'script.js',  language: 'js',   source: '...' },
  ],
};

export default myTemplate;
```

Then register it in `src/templates/index.ts` (import + append to the `templates`
array) and add its tag labels to `TEMPLATE_TAG_LABELS` in `src/templates/tags.ts`
for all three locales.

## Authoring rules

Templates must be small, self-contained, and safe to preview in a sandboxed
iframe:

- Self-contained: no external images, fonts, or network resources. The preview
  assembler inlines CSS (`<style>`) and JS (`<script>`) and applies a strict
  Content-Security-Policy (`default-src 'none'`, inline style/script only).
- The entry file (`index.html` by convention) must reference every other file
  by basename (e.g. `<link href="style.css">`, `<script src="script.js">`).
- No `localStorage`, `sessionStorage`, `document.cookie`, `fetch(`,
  `XMLHttpRequest`, `WebSocket`, `window.open`, or `window.parent` in any file
  source.
- No external URLs (`http://`, `https://`) in any file source.
- Size caps (enforced by validation): each file ≤ 40 KB, each template total
  ≤ 80 KB.
- Template IDs are kebab-case (`landing-page`, `todo-app`, …) and unique.
- File names are basenames only (`index.html`, `style.css`, `script.js`); no
  paths.
- Preview content declares its own `dir="ltr"`; the HTML source pane is always
  LTR regardless of the page locale.

## Adding a tag

1. Append the tag key to `ALLOWED_TAGS` in `src/templates/types.ts`.
2. Add the label for all three locales (`en`, `fr`, `ar`) to
   `TEMPLATE_TAG_LABELS` in `src/templates/tags.ts`.

## Validation commands

From the workspace root:

```sh
pnpm --filter @workspace/dev-code-resources run typecheck
pnpm --filter @workspace/dev-code-resources run build:pages -- \
  --base-path /devcode/ --site-url https://achrafayaou.github.io
```

`typecheck` runs `tsc --noEmit` over the React sources (including `src/templates/`).
`build:pages` exports the content snapshot (`scripts/export-static-content.ts`),
runs `validate_templates()` in `static_site/build.py`, renders the static
`/projects` page (including the templates section), and validates generated
local links.

## How the preview assembler works

`src/lib/templates-srcdoc.ts` builds the preview document from the entry file's
source:

1. Wraps the source in `<html><head><body>` if no `<html>` is present.
2. Injects the CSP `<meta>` as the first child of `<head>`.
3. Replaces each `<link href="X.css">` with an inline `<style data-file="X.css">`
   containing that file's source.
4. Replaces each `<script src="X.js">` with an inline `<script data-file="X.js">`
   (preserving `type`/`defer`/`async`/`nomodule` attributes).
5. Escapes `</style>` / `</script>` sequences inside inlined sources so they
   cannot close the wrapper tags early.

The static site mirrors this logic in `static_site/static/site.js`
(`buildPreviewDocument`) and mounts the result in a
`sandbox="allow-scripts allow-forms"` iframe with `referrerpolicy="no-referrer"`
and no `allow-same-origin`.

## Known parity gaps

- **Syntax highlighting**: the React code viewer applies `tokenizeCode()` and
  wraps tokens in `<span class="syntax-*">` elements. The static viewer renders
  the raw source as plain text inside `<code>` (no client-side tokenizer in
  `site.js` by design, to keep the static JS dependency-free). This is a
  deliberate v0.3 parity gap.
