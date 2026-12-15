import Fastify from "fastify";
import { render } from "./renderer.js";
import { authorize, checkRateLimit, checkQuota } from "./auth.js";
import { incrementUsage, currentMonth, addWaitlist, waitlistCount, keyEmailExists, createKeyForEmail, recordPageview, pageviewStats } from "./db.js";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/* invoice template for the free tool (server-side; clients only send data) */
const INVOICE_TEMPLATE_CANDIDATES = [
  path.join(import.meta.dirname, "..", "templates", "invoice", "template.hbs"),
  path.join(import.meta.dirname, "..", "..", "templates", "invoice", "template.hbs"),
];
const INVOICE_TEMPLATE = readFileSync(
  INVOICE_TEMPLATE_CANDIDATES.find((p) => existsSync(p)),
  "utf8"
);

/* certificate template for the free tool (server-side; clients only send data) */
const CERT_TEMPLATE_CANDIDATES = [
  path.join(import.meta.dirname, "..", "templates", "certificate", "template.hbs"),
  path.join(import.meta.dirname, "..", "..", "templates", "certificate", "template.hbs"),
];
const CERTIFICATE_TEMPLATE = readFileSync(
  CERT_TEMPLATE_CANDIDATES.find((p) => existsSync(p)),
  "utf8"
);

/* OG image template for the free tool (server-side; clients only send data) */
const OG_TEMPLATE_CANDIDATES = [
  path.join(import.meta.dirname, "..", "templates", "og", "template.hbs"),
  path.join(import.meta.dirname, "..", "..", "templates", "og", "template.hbs"),
];
const OG_TEMPLATE = readFileSync(
  OG_TEMPLATE_CANDIDATES.find((p) => existsSync(p)),
  "utf8"
);

const app = Fastify({
  logger: { level: "info" },
  bodyLimit: 5 * 1024 * 1024,
});

const SAFE_FILENAME = /[^a-zA-Z0-9._-]/g;

app.get("/healthz", async () => ({ ok: true, service: "renderdock-api" }));

/* free tool endpoints: no auth, strict limits, no URL mode, markdown + invoice only */
const TOOL_ORIGINS = ["https://renderdock.dev", "https://tools.renderdock.dev", "http://localhost:4321"];
const toolHits = new Map();
let toolDay = new Date().toISOString().slice(0, 10);
let toolDayCount = 0;

function toolCors(req, reply) {
  const origin = req.headers.origin || "";
  if (TOOL_ORIGINS.includes(origin)) reply.header("Access-Control-Allow-Origin", origin);
}

function toolAllow(req, reply) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const hits = (toolHits.get(ip) || []).filter((t) => now - t < 60000);
  if (hits.length >= 3) {
    reply.code(429).send({ error: "rate limit exceeded, try again in a minute" });
    return false;
  }
  hits.push(now);
  toolHits.set(ip, hits);
  const day = new Date().toISOString().slice(0, 10);
  if (day !== toolDay) { toolDay = day; toolDayCount = 0; }
  if (toolDayCount >= 1000) {
    reply.code(429).send({ error: "daily tool limit reached, come back tomorrow" });
    return false;
  }
  toolDayCount += 1;
  return true;
}

function toolOptions(req, reply) {
  reply.code(204);
  toolCors(req, reply);
  reply.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  reply.header("Access-Control-Allow-Headers", "Content-Type");
  reply.header("Access-Control-Max-Age", "86400");
  return reply.send();
}
app.options("/v1/tool-render", toolOptions);
app.options("/v1/tool-invoice", toolOptions);
app.options("/v1/tool-certificate", toolOptions);
app.options("/v1/tool-og", toolOptions);

app.post("/v1/tool-render", async (req, reply) => {
  toolCors(req, reply);
  if (!toolAllow(req, reply)) return;
  const markdown = typeof req.body?.markdown === "string" ? req.body.markdown : "";
  if (!markdown || markdown.length > 200000) {
    return reply.code(400).send({ error: "markdown must be a non-empty string under 200KB" });
  }
  const format = req.body?.format === "png" ? "png" : "pdf";
  const title = typeof req.body?.title === "string" ? req.body.title.slice(0, 200) : "";
  try {
    const output = await render({ markdown, title }, format);
    reply.type(format === "pdf" ? "application/pdf" : "image/png");
    reply.header("Content-Disposition", `attachment; filename="document.${format}"`);
    return reply.send(output);
  } catch (err) {
    req.log.error({ err }, "tool render failed");
    return reply.code(500).send({ error: "render failed" });
  }
});

app.post("/v1/tool-invoice", async (req, reply) => {
  toolCors(req, reply);
  if (!toolAllow(req, reply)) return;
  const invoice = req.body?.invoice;
  if (typeof invoice !== "object" || invoice === null || Array.isArray(invoice)) {
    return reply.code(400).send({ error: "invoice must be an object" });
  }
  const format = req.body?.format === "png" ? "png" : "pdf";
  try {
    const output = await render({ template: INVOICE_TEMPLATE, data: invoice }, format);
    reply.type(format === "pdf" ? "application/pdf" : "image/png");
    reply.header("Content-Disposition", `attachment; filename="invoice.${format}"`);
    return reply.send(output);
  } catch (err) {
    req.log.error({ err }, "tool invoice failed");
    return reply.code(500).send({ error: "render failed" });
  }
});

app.post("/v1/tool-certificate", async (req, reply) => {
  toolCors(req, reply);
  if (!toolAllow(req, reply)) return;
  const cert = req.body?.certificate;
  if (typeof cert !== "object" || cert === null || Array.isArray(cert)) {
    return reply.code(400).send({ error: "certificate must be an object" });
  }
  const format = req.body?.format === "png" ? "png" : "pdf";
  try {
    const output = await render({ template: CERTIFICATE_TEMPLATE, data: cert }, format);
    reply.type(format === "pdf" ? "application/pdf" : "image/png");
    reply.header("Content-Disposition", `attachment; filename="certificate.${format}"`);
    return reply.send(output);
  } catch (err) {
    req.log.error({ err }, "tool certificate failed");
    return reply.code(500).send({ error: "render failed" });
  }
});

app.post("/v1/tool-og", async (req, reply) => {
  toolCors(req, reply);
  if (!toolAllow(req, reply)) return;
  const clamp = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const data = {
    brand: clamp(req.body?.brand, 40) || "RenderDock",
    title: clamp(req.body?.title, 140) || "Title",
    subtitle: clamp(req.body?.subtitle, 180) || "",
    footer: clamp(req.body?.footer, 80) || "",
    dark: req.body?.style === "dark",
  };
  try {
    const output = await render({ template: OG_TEMPLATE, data, width: 1200, height: 630 }, "png");
    reply.type("image/png");
    reply.header("Content-Disposition", 'attachment; filename="og-image.png"');
    return reply.send(output);
  } catch (err) {
    req.log.error({ err }, "tool og failed");
    return reply.code(500).send({ error: "render failed" });
  }
});

/* waitlist signup endpoint (open, CORS for renderdock.dev, rate-limited per IP in memory) */
const WAITLIST_CORS = {
  "Access-Control-Allow-Origin": "https://renderdock.dev",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};
app.options("/v1/waitlist", async (_req, reply) => {
  reply.code(204);
  for (const [k, v] of Object.entries(WAITLIST_CORS)) reply.header(k, v);
  return reply.send();
});
app.get("/v1/waitlist/count", async (_req, reply) => {
  return { waitlist: waitlistCount() };
});
const waitlistHits = new Map();
app.post("/v1/waitlist", async (req, reply) => {
  for (const [k, v] of Object.entries(WAITLIST_CORS)) reply.header(k, v);
  const ip = req.ip || "unknown";
  const now = Date.now();
  const hits = waitlistHits.get(ip) || [];
  const recent = hits.filter((t) => now - t < 60000);
  if (recent.length >= 5) {
    return reply.code(429).send({ error: "rate limit exceeded" });
  }
  recent.push(now);
  waitlistHits.set(ip, recent);

  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply.code(400).send({ error: "invalid email" });
  }
  const total = addWaitlist(email);
  return { ok: true, waitlist: total };
});

/* self-serve API key issuance: open, CORS like tools, per-IP hourly limit + daily cap, one key per email */
app.options("/v1/keys", toolOptions);
const keyHits = new Map();
let keyDay = new Date().toISOString().slice(0, 10);
let keyDayCount = 0;
app.post("/v1/keys", async (req, reply) => {
  toolCors(req, reply);
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply.code(400).send({ error: "invalid email" });
  }
  if (keyEmailExists(email)) {
    return reply
      .code(409)
      .send({ error: "this email already has a key — contact hello@renderdock.dev to recover it" });
  }
  const ip = req.ip || "unknown";
  const now = Date.now();
  const hits = (keyHits.get(ip) || []).filter((t) => now - t < 3600000);
  if (hits.length >= 3) {
    return reply.code(429).send({ error: "too many keys from this address, try again in an hour" });
  }
  const day = new Date().toISOString().slice(0, 10);
  if (day !== keyDay) { keyDay = day; keyDayCount = 0; }
  if (keyDayCount >= 100) {
    return reply.code(429).send({ error: "daily signup limit reached, try again tomorrow" });
  }
  hits.push(now);
  keyHits.set(ip, hits);
  keyDayCount += 1;
  const key = createKeyForEmail(email);
  addWaitlist(email); /* contact list for announcements */
  return { ok: true, key, plan: "free", quota: 200, docs: "https://renderdock.dev/docs/" };
});

/* first-party anonymous pageview tracking: no cookies, no IP storage, bots skipped */
app.options("/v1/pv", toolOptions);
const pvHits = new Map();
const BOT_UA = /bot|crawler|spider|slurp|headless|curl|wget|python-requests|uptimerobot|monitoring/i;
app.post("/v1/pv", async (req, reply) => {
  toolCors(req, reply);
  const ua = req.headers["user-agent"] || "";
  if (BOT_UA.test(ua)) return reply.code(204).send();
  const ip = req.ip || "unknown";
  const now = Date.now();
  const hits = (pvHits.get(ip) || []).filter((t) => now - t < 60000);
  if (hits.length >= 120) {
    return reply.code(429).send({ error: "too many requests" });
  }
  const host = typeof req.body?.host === "string" ? req.body.host.slice(0, 100) : "";
  const path = typeof req.body?.path === "string" ? req.body.path.slice(0, 300) : "";
  if (!path.startsWith("/")) return reply.code(400).send({ error: "invalid path" });
  let ref = "";
  try {
    ref = new URL(typeof req.body?.ref === "string" ? req.body.ref : "").hostname;
  } catch {}
  hits.push(now);
  pvHits.set(ip, hits);
  recordPageview(host, path, ref.slice(0, 100));
  return reply.code(204).send();
});

/* traffic report; token from STATS_TOKEN env so the numbers stay private */
app.get("/v1/pv/stats", async (req, reply) => {
  const token = process.env.STATS_TOKEN;
  if (!token || req.query.token !== token) {
    return reply.code(401).send({ error: "unauthorized" });
  }
  const days = Math.min(Math.max(Number(req.query.days) || 7, 1), 90);
  return pageviewStats(days);
});

app.get("/", async () => ({
  service: "RenderDock",
  status: "beta",
  docs: "https://renderdock.dev",
}));

app.post("/v1/render", async (req, reply) => {
  const auth = authorize(req);
  if (auth.error) {
    return reply.code(auth.status).send({ error: auth.error });
  }
  const { record } = auth;

  if (!checkRateLimit(record.key_hash)) {
    return reply.code(429).send({ error: "rate limit exceeded, try again shortly" });
  }

  const quota = checkQuota(record);
  if (!quota.ok) {
    return reply.code(402).send({ error: "monthly quota exceeded", used: quota.used, quota: quota.quota });
  }

  const body = req.body || {};
  const { format = "pdf", ...input } = body;
  if (format !== "pdf" && format !== "png") {
    return reply.code(400).send({ error: "format must be pdf or png" });
  }

  try {
    const output = await render(input, format);
    incrementUsage(record.id, currentMonth());

    reply.header("X-RenderDock-Quota", `${quota.used + 1}/${quota.quota}`);
    if (body.filename) {
      const safe = String(body.filename).replace(SAFE_FILENAME, "_");
      reply.header("Content-Disposition", `attachment; filename="${safe}.${format}"`);
    }
    return reply.type(format === "pdf" ? "application/pdf" : "image/png").send(output);
  } catch (err) {
    const badInput = [
      "invalid url",
      "only http and https are allowed",
      "urls with credentials are not allowed",
      "host did not resolve",
      "private network addresses are not allowed",
      "one of markdown, html, url or template is required",
      "markdown must be a string",
      "html must be a string",
      "url must be a string",
      "template must be a string",
      "data must be an object",
    ];
    if (badInput.includes(err.message)) {
      return reply.code(400).send({ error: err.message });
    }
    req.log.error({ err }, "render failed");
    return reply.code(500).send({ error: "render failed" });
  }
});

const port = Number(process.env.PORT) || 8787;
app.listen({ port, host: "0.0.0.0" }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`RenderDock API listening on :${port}`);
});
