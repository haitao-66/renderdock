// Generates channel attribution landing pages: landing/from/<slug>/index.html
// Usage: node tools/build-from-pages.mjs   (from the renderdock repo root)
//
// Each page is noindex (attribution only, not SEO), carries the first-party stats beacon
// (/stats.js records the /from/<slug> pageview) and embeds the free API key signup form
// that app.js already handles.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const landing = join(here, '..', 'landing');

const channels = [
  {
    slug: 'zhihu',
    lang: 'zh-CN',
    eyebrow: '来自知乎 · From Zhihu',
    note: '你可能是从知乎回答或文章过来的。欢迎。',
  },
  {
    slug: 'csdn',
    lang: 'zh-CN',
    eyebrow: '来自 CSDN · From CSDN',
    note: '你可能是从 CSDN 文章过来的。欢迎。',
  },
  {
    slug: 'juejin',
    lang: 'zh-CN',
    eyebrow: '来自掘金 · From Juejin',
    note: '你可能是从掘金文章过来的。欢迎。',
  },
  {
    slug: 'x',
    lang: 'en',
    eyebrow: 'From X',
    note: 'Saw the post on X? Welcome — grab a free key below.',
  },
  {
    slug: 'n8n',
    lang: 'en',
    eyebrow: 'From the n8n community',
    note: 'Using n8n? Drop document rendering into any workflow with the verified community node n8n-nodes-renderdock (n8n Cloud + self-hosted).',
    h1: 'Workflow in.<br>Branded PDF out.',
    sub: 'RenderDock is the document layer for n8n: turn form submissions, spreadsheets, feeds, and API data into invoices, certificates, and reports — saved and emailed straight from your workflow.',
    usecases: 'Invoices · Certificates · Monthly reports · RSS digests · Web page archives',
    actions: `<a class="button" href="#waitlist">Get a free API key</a>
      <a class="text-link" href="https://youtu.be/RUginIbuRw8">Watch the 4-min tutorial</a>
      <a class="text-link" href="/templates/">Browse template packs</a>`,
  },
  {
    slug: 'hn',
    lang: 'en',
    eyebrow: 'From Hacker News',
    note: 'Found us on Hacker News? Welcome — grab a free key below.',
  },
  {
    slug: 'devto',
    lang: 'en',
    eyebrow: 'From DEV',
    note: 'Reading on DEV? Welcome — grab a free key below.',
  },
];

const page = (c) => `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.eyebrow} — RenderDock</title>
<meta name="description" content="RenderDock turns Markdown, HTML, and JSON into production-quality PDFs and screenshots through one API — built for AI agents and automations.">
<meta name="robots" content="noindex, nofollow">
<link rel="stylesheet" href="/styles.css">
<style>
  .from-eyebrow { margin: 0 0 1rem; font-family: var(--sans); font-size: .8rem; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--cobalt); }
  .from-note { margin: 1.1rem 0 0; color: var(--ink-soft); }
</style>
</head>
<body>

<header class="site-header">
  <a class="wordmark" href="/">RenderDock</a>
  <nav class="site-nav" aria-label="Main">
    <a href="/tools/">Tools</a>
    <a href="/templates/">Templates</a>
    <a href="/pricing/">Pricing</a>
    <a href="/docs/">Docs</a>
    <a class="button button-small" href="#waitlist">Get a free API key</a>
  </nav>
</header>

<main>
  <section class="hero">
    <p class="from-eyebrow">${c.eyebrow}</p>
    <h1>${c.h1 || 'Drafts in.<br>Documents out.'}</h1>
    <p class="hero-sub">${c.sub || 'RenderDock turns Markdown, HTML, and JSON into production-quality PDFs and screenshots through one API — built for AI agents and automations.'}</p>
    <p class="from-note">${c.note}</p>
    <p class="hero-usecases">${c.usecases || 'AI reports · Invoices &amp; certificates · Dynamic OG images · Web page screenshots'}</p>
    <p class="hero-actions">
      ${c.actions || `<a class="button" href="#waitlist">Get a free API key</a>
      <a class="text-link" href="/tools/">Try the free tools — no signup</a>
      <a class="text-link" href="/templates/">Browse template packs</a>`}
    </p>
  </section>

  <section class="waitlist" id="waitlist">
    <h2>Get your free API key</h2>
    <p class="waitlist-note">200 renders a month, free forever. No credit card. Works with the REST API, the MCP server, and the n8n node.</p>
    <form id="waitlist-form" class="waitlist-form" novalidate>
      <label class="visually-hidden" for="email">Email address</label>
      <input id="email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required>
      <button class="button" type="submit">Get my API key</button>
    </form>
    <p id="waitlist-error" class="waitlist-error" role="alert" hidden></p>
    <div id="waitlist-done" class="waitlist-done" hidden>
      <p>Here's your key — copy it now, we can't show it again:</p>
      <div class="key-box">
        <code id="key-value"></code>
        <button class="button button-small" type="button" id="key-copy">Copy</button>
      </div>
      <p class="waitlist-note">Use it as <code>Authorization: Bearer …</code>. Start with the <a href="/docs/">API docs</a> or grab a <a href="/templates/">template</a>.</p>
    </div>
  </section>
</main>

<footer class="site-footer">
  <p>Set in Georgia and Segoe UI. Rendered by RenderDock.</p>
  <p>© 2026 RenderDock — hello@renderdock.dev</p>
  <nav class="footer-links" aria-label="Legal">
    <a href="/tools/">Tools</a>
    <a href="/templates/">Templates</a>
    <a href="/blog/">Blog</a>
    <a href="/terms/">Terms</a>
    <a href="/privacy/">Privacy</a>
    <a href="/refund/">Refund</a>
  </nav>
</footer>

<script src="/app.js"></script>
<script src="/stats.js" defer></script>
</body>
</html>
`;

for (const c of channels) {
  const dir = join(landing, 'from', c.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(c), 'utf8');
  console.log('wrote landing/from/' + c.slug + '/index.html');
}
