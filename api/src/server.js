import Fastify from "fastify";
import { render } from "./renderer.js";
import { authorize, checkRateLimit, checkQuota } from "./auth.js";
import { incrementUsage, currentMonth, addWaitlist, waitlistCount } from "./db.js";

const app = Fastify({
  logger: { level: "info" },
  bodyLimit: 5 * 1024 * 1024,
});

const SAFE_FILENAME = /[^a-zA-Z0-9._-]/g;

app.get("/healthz", async () => ({ ok: true, service: "renderdock-api" }));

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
