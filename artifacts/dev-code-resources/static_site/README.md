# Static-site publisher

This publisher turns the current Dev Code Resources lesson data into ordinary
HTML, CSS, JavaScript, JSON, and Jinja-rendered pages for static hosting.

## Build the site

From the workspace root, after installing the JavaScript workspace dependencies:

```sh
pnpm --filter @workspace/dev-code-resources run build:pages
```

The command exports the current English, French, and Arabic content as a
temporary JSON snapshot, resolves the pinned Jinja dependency with `uv`,
validates translations, lesson/path references, and generated local links, then
writes the generated website to `artifacts/dev-code-resources/output/`.

For a GitHub Pages repository site, include the repository path and the real
public URL:

```sh
pnpm --filter @workspace/dev-code-resources run build:pages -- \
  --base-path /repository-name/ \
  --site-url https://account.github.io
```

`--site-url` enables canonical tags and a valid `sitemap.xml`. The build omits
the sitemap when no public URL is known instead of inserting a placeholder
domain. `--base-path` defaults to `/`, which is appropriate for a user or
organization site at the domain root.

The output includes localized page routes, a client-side search index,
`robots.txt`, `.nojekyll`, and GitHub Pages-compatible `404.html` files. The
generated `output/` directory is ignored by Git and Replit deployment; keep the
source and build command in the repository and generate the output when needed.

## Source content

The Replit preview's typed lesson data is in `src/content.ts`; translated tags
and help-center copy are in `src/refinements.ts`, and interface translations
are in `src/App.tsx`. The export script combines these into JSON for the Python
publisher. Add translations to all three supported locales before publishing a
lesson. The fourth locale is intentionally not selected yet.
