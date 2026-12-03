# Dev Code Resources

A multilingual learning site with concise web-development lessons, guided
learning paths, practical project briefs, references, and a small help center.
The workspace includes a React/Vite preview and a Python/Jinja static-site
publisher.

## Languages and learning content

The first release contains 100 original lessons in English, French, and
Arabic: 25 HTML, 25 CSS, 30 JavaScript, 10 SVG, and 10 web-fundamentals lessons.
Lessons cover beginner, intermediate, and advanced levels. Arabic pages use
right-to-left layout while code examples remain left-to-right. The fourth
locale has not been selected yet.

Lessons and paths are maintained in
`artifacts/dev-code-resources/src/content.ts`. Translated tags and help-center
copy are in `src/refinements.ts`, and interface text is in `src/App.tsx`.
Favorites, completion marks, and feedback stay in the browser's local storage;
they are not sent to a service.

## Run the learning site

Install the workspace dependencies and start the web workflow:

```sh
pnpm install
pnpm --filter @workspace/dev-code-resources run dev
```

Useful checks:

```sh
pnpm --filter @workspace/dev-code-resources run typecheck
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run build
```

## Build a static site

The Jinja publisher exports the current content, checks translations and local
links, then writes the static site to
`artifacts/dev-code-resources/output/`:

```sh
pnpm --filter @workspace/dev-code-resources run build:pages
```

For a GitHub Pages repository site, provide its path and the public HTTPS
origin:

```sh
pnpm --filter @workspace/dev-code-resources run build:pages -- \
  --base-path /repository-name/ \
  --site-url https://account.github.io
```

The sitemap is created only when `--site-url` is set. See
`artifacts/dev-code-resources/static_site/README.md` for publisher details.

---

## Ownership & License

(c) 2026 Achraf Ayaou (achrafayaou). All rights reserved.
This project is proprietary. Unauthorized use, copying, or redistribution is prohibited.
