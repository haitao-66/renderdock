# RenderDock

**Agent-native rendering API** — turn Markdown, HTML, and JSON into polished PDFs and screenshots. One API, built for AI agents, automations, and developers.

- REST API · MCP server · n8n node
- Free tier: 200 renders/month forever
- Site: https://renderdock.dev · Repo: https://github.com/haitao-66/renderdock
- npm: [@renderdock/mcp](https://www.npmjs.com/package/@renderdock/mcp) · [n8n-nodes-renderdock](https://www.npmjs.com/package/n8n-nodes-renderdock)
- Status: **Beta development** — week 4 (repo born 2026-11-17)

## Repository layout

| Path | What it is |
| --- | --- |
| `docs/architecture.md` | Technical architecture and decisions |
| `landing/` | Static landing page + waitlist (served by `static-server.js` for local preview) |
| `static-server.js` | Zero-dependency Node static server (waitlist writes to `landing/waitlist.json`) |
| `api/` | Rendering API — Fastify + Playwright, keys + metering (SQLite) |
| `mcp/` | MCP server (`@renderdock/mcp`) — gives agents a `render` tool |
| `n8n-node/` | n8n community node (`n8n-nodes-renderdock`) |
| `tools/node/` | Local Node 24 toolchain (gitignored) |
| `.claude/launch.json` | Preview configuration for the Claude desktop app |

## Quick start

```bash
# landing preview (node tools/node/node.exe)
node static-server.js            # http://localhost:4321

# API
cd api
npm install && npx playwright install chromium
npm run create-key               # prints an API key
npm start                        # http://127.0.0.1:8787

curl -X POST http://127.0.0.1:8787/v1/render \
  -H "Authorization: Bearer <key>" \
  -H "Content-Type: application/json" \
  -d '{"markdown": "# Hello", "format": "pdf"}' -o out.pdf

# Regression suite (self-contained; spawns isolated API servers + temp DBs)
node test/regression.mjs         # or: npm test

# MCP server (needs the API running + a key)
cd mcp
npm install
RENDERDOCK_API_KEY=<key> node src/index.js   # stdio transport
node test/run-test.mjs <key>                # smoke test
```

## Week 1 tasks

- [x] Name + domain availability (renderdock.dev)
- [x] Project scaffold + git
- [x] Architecture doc
- [x] Landing page + waitlist (local preview)
- [x] Initial commit

## Week 2 tasks

- [x] Local Node toolchain (Node 24.22.3 in `tools/node/`)
- [x] API scaffold: renderer core (markdown/html/url/template → pdf/png)
- [x] Markdown print theme (`api/themes/report.css`)
- [x] API key auth, rate limit, monthly quota (node:sqlite)
- [x] SSRF guard for URL rendering
- [x] End-to-end render test (`api/test/e2e.mjs`, 10/10)
- [x] Commit

## Week 3 tasks

- [x] Website live on renderdock.dev (Cloudflare Pages) with pricing + legal pages
- [x] MCP server (`mcp/`, smoke-tested end to end)
- [x] First blog post (`/blog/markdown-to-pdf-for-ai-agents/`)
- [x] Waitlist form fallback (mailto on static hosting)
- [ ] MCP directory listings (PulseMCP, Glama)
- [ ] Waitlist backend (Pages Function + KV) — pending KV token permission
- [x] Email forwarding for hello@renderdock.dev

## Week 4 (in progress)

- [x] n8n community node (`n8n-node/`, plain JS, syntax-checked)
- [x] API docs page live at `/docs/`
- [x] Waitlist Pages Function (`landing/functions/waitlist.js`) — needs KV binding
- [ ] n8n community node listing
- [ ] Beta recruitment posts (Reddit, X)
- [ ] GitHub + npm accounts for public distribution
