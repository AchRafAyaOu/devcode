import type { Template } from '../types';

const t = (en: string, fr: string, ar: string) => ({ en, fr, ar }) as const;

const landingPage: Template = {
  id: 'landing-page',
  name: t('Landing page', "Page d'accueil", 'صفحة هبوط'),
  description: t(
    'A small product landing page with a hero, CTA, and a three-item feature row.',
    'Une petite page produit avec un héros, un bouton et trois atouts.',
    'صفحة منتج صغيرة مع قسم رئيسي وزر إجراء وثلاث مزايا.',
  ),
  tags: ['html', 'css', 'layout'],
  difficulty: 'Beginner',
  minutes: 8,
  tone: 'primary',
  entry: 'index.html',
  files: [
    {
      name: 'index.html',
      language: 'html',
      source: `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Acme — Build something clear</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="site-header">
    <a class="brand" href="#top">Acme</a>
    <nav aria-label="Primary">
      <a href="#top">Home</a>
      <a href="#features">Features</a>
      <a href="#pricing">Pricing</a>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <p class="eyebrow">Small team, clear product</p>
      <h1>Make your next idea feel inevitable.</h1>
      <p class="lead">Acme turns a rough plan into a focused product page you can ship this week.</p>
      <a class="cta" href="#features">See how it works</a>
    </section>

    <section id="features" class="features" aria-labelledby="features-title">
      <h2 id="features-title">Three things we do well</h2>
      <div class="feature-grid">
        <article class="feature">
          <span class="feature-mark" aria-hidden="true">◐</span>
          <h3>Clear structure</h3>
          <p>Every page starts with a real hierarchy, not a pile of boxes.</p>
        </article>
        <article class="feature">
          <span class="feature-mark" aria-hidden="true">▦</span>
          <h3>Useful layout</h3>
          <p>Grids and spacing that stay readable on phones and wide screens.</p>
        </article>
        <article class="feature">
          <span class="feature-mark" aria-hidden="true">✦</span>
          <h3>Honest details</h3>
          <p>Visible focus, sensible copy, and no decoration that gets in the way.</p>
        </article>
      </div>
    </section>

    <section id="pricing" class="pricing">
      <h2>Simple pricing</h2>
      <p>One plan. No seats to count. Start free and upgrade when it matters.</p>
      <a class="cta cta-quiet" href="#top">Start free</a>
    </section>
  </main>

  <footer class="site-footer">
    <p>Acme — a small demo for learning layout.</p>
  </footer>
</body>
</html>
`,
    },
    {
      name: 'style.css',
      language: 'css',
      source: `:root {
  color-scheme: light;
  --ink: #1e2a26;
  --muted: #5d6b64;
  --paper: #f7f5ef;
  --surface: #fffdf8;
  --line: #dedbd2;
  --accent: #246b5b;
  --accent-soft: #e4f0ea;
  --radius: 14px;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  line-height: 1.6;
}

a { color: inherit; }

.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px;
}

.brand {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  text-decoration: none;
}

nav {
  display: flex;
  gap: 18px;
  font-size: 0.9rem;
}

nav a {
  color: var(--muted);
  text-decoration: none;
}

nav a:hover,
nav a:focus-visible { color: var(--accent); }

main {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px;
}

.hero {
  max-width: 720px;
  padding: 72px 0 64px;
}

.eyebrow {
  margin: 0 0 12px;
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2.4rem, 6vw, 4.6rem);
  line-height: 1.02;
  letter-spacing: -0.055em;
}

.lead {
  max-width: 560px;
  margin: 22px 0 28px;
  color: var(--muted);
  font-size: 1.05rem;
}

.cta {
  display: inline-block;
  padding: 13px 18px;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  text-decoration: none;
}

.cta:hover { filter: brightness(1.08); }

.cta-quiet {
  background: var(--accent-soft);
  color: var(--accent);
}

.features {
  padding: 48px 0;
  border-top: 1px solid var(--line);
}

.features h2,
.pricing h2 {
  margin: 0 0 24px;
  font-size: 1.6rem;
  letter-spacing: -0.03em;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.feature {
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.feature-mark {
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 1.2rem;
}

.feature h3 {
  margin: 16px 0 8px;
  font-size: 1.05rem;
}

.feature p {
  margin: 0;
  color: var(--muted);
  font-size: 0.92rem;
}

.pricing {
  padding: 48px 0;
  border-top: 1px solid var(--line);
}

.pricing p {
  max-width: 560px;
  color: var(--muted);
}

.site-footer {
  max-width: 1040px;
  margin: 0 auto;
  padding: 24px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.82rem;
}

a:focus-visible,
.cta:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}

@media (max-width: 480px) {
  .hero { padding: 48px 0 40px; }
  .feature-grid { grid-template-columns: 1fr; }
  nav { gap: 12px; }
}
`,
    },
  ],
};

export default landingPage;
