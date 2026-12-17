// RenderDock extended regression suite.
// Run: node test/regression.mjs   (no args; spawns isolated servers + temp DBs)
// Covers: Markdown fixes (long code lines, RTL scripts, task lists, footnotes),
// HTML input, URL input, PNG screenshots, OG images, invoice + certificate tools.
// The URL checks need internet access; override the target with RENDERDOCK_TEST_URL.
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { markdownToHtml, templateToHtml, render } from "../src/renderer.js";

const API_DIR = path.join(import.meta.dirname, "..");
const TEMPLATES_DIR = path.join(API_DIR, "..", "templates");
const TEST_URL = process.env.RENDERDOCK_TEST_URL || "https://example.com";

const INVOICE_TEMPLATE = fs.readFileSync(path.join(TEMPLATES_DIR, "invoice", "template.hbs"), "utf8");
const CERTIFICATE_TEMPLATE = fs.readFileSync(path.join(TEMPLATES_DIR, "certificate", "template.hbs"), "utf8");
const OG_TEMPLATE = fs.readFileSync(path.join(TEMPLATES_DIR, "og", "template.hbs"), "utf8");

const LONG_CODE_LINE =
  'const message = "This line of code is deliberately very long so we can see whether the PDF wraps it or cuts it off at the edge of the code block.";';
const LONG_URL =
  "https://example.com/a/very/long/path/without/any/spaces/that/keeps/going/and/going/until/it/has/to/wrap/somewhere/on/the/page/0123456789";

const MARKDOWN_FIXTURE = `# تقرير الأسبوعي

مرحبا بالعالم. هذا تقرير قصير باللغة العربية لاختبار عرض النص.

یہ اردو میں ایک مختصر رپورٹ ہے۔

\`\`\`js
${LONG_CODE_LINE}
\`\`\`

- [x] Done task
- [ ] Open task

Long URL:
${LONG_URL}

Footnote reference[^1].

[^1]: The footnote text.
`;

const HTML_FIXTURE = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@page { size: A4; margin: 16mm; }
body { margin: 0; font-family: Georgia, serif; color: #191713; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid #d9d4c7; padding: 6px 10px; text-align: left; }
</style></head>
<body>
<h1>HTML input regression</h1>
<p>This document was rendered from raw HTML.</p>
<table><tr><th>Item</th><th>Total</th></tr><tr><td>Starter plan</td><td>$19.00</td></tr></table>
</body></html>`;

function money(n) {
  return "$" + n.toFixed(2);
}

function buildInvoice() {
  const quantities = [{ description: "Platform subscription — December", quantity: 2, unitPrice: 450 }];
  const items = quantities.map((it) => ({
    description: it.description,
    quantity: String(it.quantity),
    unitPrice: money(it.unitPrice),
    amount: money(it.quantity * it.unitPrice),
  }));
  const subtotal = quantities.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
  const taxRate = 8;
  const tax = (subtotal * taxRate) / 100;
  return {
    number: "INV-REG-0001",
    issued: "December 18, 2026",
    dueDate: "January 1, 2027",
    seller: {
      name: "RenderDock",
      tagline: "Drafts in. Documents out.",
      address: ["71 Ayer Rajah Crescent, #03-01", "Singapore 139951"],
      email: "hello@renderdock.dev",
      website: "renderdock.dev",
    },
    buyer: {
      name: "Regression Test Buyer",
      address: ["1 Test Street"],
      email: "buyer@example.com",
    },
    items,
    subtotal: money(subtotal),
    taxRate: taxRate + "%",
    taxLabel: "Tax",
    tax: money(tax),
    total: money(subtotal + tax),
    notes: "Automated regression fixture.",
    paymentTerms: "Bank transfer within 14 days.",
  };
}

const CERTIFICATE = {
  issuer: "RenderDock Academy",
  kind: "Completion",
  recipient: "Wei Lin",
  description: "for completing the RenderDock API Integration course",
  signatoryOne: { name: "Morgan Vale", role: "Program Director" },
  signatoryTwo: { name: "Alex Chen", role: "Registrar" },
  date: "December 18, 2026",
  number: "RD-2026-0117",
};

const OG = {
  brand: "RenderDock",
  title: "Drafts in.\nDocuments out.",
  subtitle: "One API for PDFs and screenshots.",
  footer: "renderdock.dev",
};

/* ---------- assertions + helpers ---------- */

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function assertPdf(buf, label, minBytes = 800) {
  assert(buf.subarray(0, 5).toString() === "%PDF-", `${label}: missing %PDF magic`);
  assert(buf.length >= minBytes, `${label}: suspiciously small (${buf.length} bytes)`);
  assert(buf.subarray(-2048).toString("latin1").includes("%%EOF"), `${label}: missing %%EOF`);
}

function pngInfo(buf, label) {
  assert(buf.length > 24, `${label}: PNG too small`);
  assert(buf.subarray(0, 8).toString("hex") === "89504e470d0a1a0a", `${label}: missing PNG signature`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function assertPng(buf, label, { width, minWidth, minHeight, exactWidth, exactHeight } = {}) {
  const info = pngInfo(buf, label);
  if (width !== undefined) assert(info.width === width, `${label}: expected width ${width}, got ${info.width}`);
  if (minWidth !== undefined) assert(info.width >= minWidth, `${label}: width ${info.width} < ${minWidth}`);
  if (minHeight !== undefined) assert(info.height >= minHeight, `${label}: height ${info.height} < ${minHeight}`);
  if (exactWidth !== undefined) assert(info.width === exactWidth, `${label}: expected width ${exactWidth}, got ${info.width}`);
  if (exactHeight !== undefined) assert(info.height === exactHeight, `${label}: expected height ${exactHeight}, got ${info.height}`);
  return info;
}

const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push(["ok", name]);
    console.log(`ok   ${name}`);
  } catch (err) {
    results.push(["FAIL", name]);
    console.log(`FAIL ${name}: ${err.message}`);
  }
}

/* ---------- isolated child API servers ---------- */

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const port = await freePort();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "renderdock-regression-"));
  const child = spawn(process.execPath, [path.join(API_DIR, "src", "server.js")], {
    env: { ...process.env, PORT: String(port), RENDERDOCK_DATA: dataDir },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (d) => { log += d; });
  child.stderr.on("data", (d) => { log += d; });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) throw new Error(`server exited early:\n${log.slice(-800)}`);
    try {
      const res = await fetch(`${base}/healthz`);
      if (res.ok) return { base, child, dataDir };
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  child.kill();
  throw new Error(`server did not become ready:\n${log.slice(-800)}`);
}

async function stopServer(server) {
  if (!server) return;
  const { child, dataDir } = server;
  if (child.exitCode === null) {
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        try { child.kill(); } catch {}
        resolve();
      }, 5000);
      child.once("exit", () => { clearTimeout(timer); resolve(); });
      child.kill();
    });
  }
  fs.rmSync(dataDir, { recursive: true, force: true });
}

async function postJson(base, pathname, body, headers = {}) {
  const res = await fetch(base + pathname, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get("content-type") || "";
  let json = null;
  if (type.includes("application/json")) {
    try { json = JSON.parse(buf.toString("utf8")); } catch {}
  }
  return { res, buf, type, json };
}

/* ---------- main ---------- */

const browser = await chromium.launch();
const servers = [];

try {
  /* --- Markdown rendering fixes (HTML/DOM-level + PDF/PNG) --- */
  const mdHtml = await markdownToHtml(MARKDOWN_FIXTURE, { title: "Regression" });
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.emulateMedia({ media: "print" });
  await page.setContent(mdHtml, { waitUntil: "load" });
  const dom = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    const pre = document.querySelector("pre");
    const body = document.querySelector(".markdown-body");
    const h1 = document.querySelector("h1");
    const arabicP = [...document.querySelectorAll("p")].find((p) => p.textContent.includes("مرحبا"));
    const urduP = [...document.querySelectorAll("p")].find((p) => p.textContent.includes("اردو"));
    const boxes = [...document.querySelectorAll(".task-list-item-checkbox")];
    return {
      preText: pre.textContent,
      preScrollWidth: pre.scrollWidth,
      preClientWidth: pre.clientWidth,
      preWhiteSpace: cs(pre).whiteSpace,
      preDirection: cs(pre).direction,
      pageScrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      bodyRight: Math.round(body.getBoundingClientRect().right),
      h1Direction: h1 ? cs(h1).direction : null,
      arabicDirection: arabicP ? cs(arabicP).direction : null,
      urduDirection: urduP ? cs(urduP).direction : null,
      checkboxCount: boxes.length,
      checkboxStates: boxes.map((b) => b.checked),
      footnoteRefs: document.querySelectorAll(".footnote-ref").length,
      footnoteItems: document.querySelectorAll(".footnotes-list li").length,
      footnoteText: document.querySelector(".footnotes-list")?.textContent || "",
      bodyText: document.body.innerText,
    };
  });
  await page.close();

  await check("markdown: long code line wraps inside the code block (not clipped)", () => {
    assert(dom.preWhiteSpace === "pre-wrap", `pre white-space is ${dom.preWhiteSpace}`);
    assert(dom.preText.includes(LONG_CODE_LINE), "full code line missing from rendered pre");
    assert(dom.preScrollWidth <= dom.preClientWidth + 1, `pre overflows: ${dom.preScrollWidth} > ${dom.preClientWidth}`);
  });

  await check("markdown: long URL wraps within the page width", () => {
    assert(dom.pageScrollWidth <= dom.viewportWidth + 1, `page overflows: ${dom.pageScrollWidth} > ${dom.viewportWidth}`);
    assert(dom.bodyText.includes(LONG_URL), "long URL missing from rendered text");
  });

  await check("markdown: Arabic/Urdu blocks are RTL and code stays LTR", () => {
    assert(dom.h1Direction === "rtl", `Arabic h1 direction is ${dom.h1Direction}`);
    assert(dom.arabicDirection === "rtl", `Arabic paragraph direction is ${dom.arabicDirection}`);
    assert(dom.urduDirection === "rtl", `Urdu paragraph direction is ${dom.urduDirection}`);
    assert(dom.preDirection === "ltr", `pre direction is ${dom.preDirection}`);
  });

  await check("markdown: task list renders as checkboxes (no raw [x]/[ ])", () => {
    assert(dom.checkboxCount === 2, `expected 2 checkboxes, got ${dom.checkboxCount}`);
    assert(dom.checkboxStates[0] === true && dom.checkboxStates[1] === false, `unexpected checkbox states: ${dom.checkboxStates}`);
    assert(dom.bodyText.includes("Done task") && dom.bodyText.includes("Open task"), "task labels missing");
    assert(!dom.bodyText.includes("[x]") && !dom.bodyText.includes("[ ]"), "raw task markdown still present");
  });

  await check("markdown: footnotes render as superscript ref + endnote (no raw [^1])", () => {
    assert(dom.footnoteRefs === 1, `expected 1 footnote ref, got ${dom.footnoteRefs}`);
    assert(dom.footnoteItems === 1, `expected 1 footnote item, got ${dom.footnoteItems}`);
    assert(dom.footnoteText.includes("The footnote text"), "footnote text missing");
    assert(!dom.bodyText.includes("[^1]"), "raw footnote markdown still present");
  });

  await check("markdown: PDF and PNG outputs are valid", async () => {
    const pdf = await render({ markdown: MARKDOWN_FIXTURE }, "pdf");
    assertPdf(pdf, "markdown pdf", 2000);
    const png = await render({ markdown: MARKDOWN_FIXTURE }, "png");
    assertPng(png, "markdown png", { exactWidth: 1280, minHeight: 300 });
  });

  /* --- HTML input (renderer-level) --- */
  await check("renders HTML input → PDF", async () => {
    const pdf = await render({ html: HTML_FIXTURE }, "pdf");
    assertPdf(pdf, "html pdf");
  });

  await check("renders HTML input → PNG screenshot", async () => {
    const png = await render({ html: HTML_FIXTURE }, "png");
    assertPng(png, "html png", { exactWidth: 1280, minHeight: 200 });
  });

  /* --- Invoice template (incl. 2 × $450 + 8% tax = $972 math) --- */
  const invoice = buildInvoice();
  await check("invoice: line items and totals ($900 + $72 tax = $972) render into HTML", () => {
    assert(invoice.subtotal === "$900.00" && invoice.tax === "$72.00" && invoice.total === "$972.00", "fixture math wrong");
    const html = templateToHtml(INVOICE_TEMPLATE, invoice);
    for (const needle of ["INV-REG-0001", "Regression Test Buyer", "$900.00", "$72.00", "$972.00", "Tax (8%)"]) {
      assert(html.includes(needle), `invoice HTML missing ${needle}`);
    }
  });

  await check("invoice template: PDF + PNG outputs are valid", async () => {
    const pdf = await render({ template: INVOICE_TEMPLATE, data: invoice }, "pdf");
    assertPdf(pdf, "invoice pdf", 3000);
    const png = await render({ template: INVOICE_TEMPLATE, data: invoice }, "png");
    assertPng(png, "invoice png", { exactWidth: 1280, minHeight: 500 });
  });

  /* --- Certificate template --- */
  await check("certificate: recipient/issuer fields render into HTML and PDF/PNG are valid", async () => {
    const html = templateToHtml(CERTIFICATE_TEMPLATE, CERTIFICATE);
    for (const needle of ["Certificate of Completion", "Wei Lin", "RD-2026-0117", "RenderDock Academy"]) {
      assert(html.includes(needle), `certificate HTML missing ${needle}`);
    }
    const pdf = await render({ template: CERTIFICATE_TEMPLATE, data: CERTIFICATE }, "pdf");
    assertPdf(pdf, "certificate pdf", 2000);
    const png = await render({ template: CERTIFICATE_TEMPLATE, data: CERTIFICATE }, "png");
    assertPng(png, "certificate png", { exactWidth: 1280, minHeight: 500 });
  });

  /* --- OG template (light/dark; 1200×630) --- */
  let ogTemplateLight;
  await check("og template: light and dark variants are 1200×630 PNGs and differ", async () => {
    ogTemplateLight = await render({ template: OG_TEMPLATE, data: { ...OG, dark: false }, width: 1200, height: 630 }, "png");
    const dark = await render({ template: OG_TEMPLATE, data: { ...OG, dark: true }, width: 1200, height: 630 }, "png");
    assertPng(ogTemplateLight, "og light", { exactWidth: 1200, exactHeight: 630 });
    assertPng(dark, "og dark", { exactWidth: 1200, exactHeight: 630 });
    assert(Buffer.compare(ogTemplateLight, dark) !== 0, "light and dark OG images are identical");
  });

  /* --- HTTP API checks against isolated server #1 --- */
  let server1 = await startServer();
  servers.push(server1);

  let apiKey = "";
  await check("POST /v1/keys issues a free key; duplicate email → 409", async () => {
    const first = await postJson(server1.base, "/v1/keys", { email: "regression@example.com" });
    assert(first.res.status === 200, `status ${first.res.status}`);
    assert(first.json?.key?.startsWith("rd_"), "no key returned");
    assert(first.json?.quota === 200 && first.json?.plan === "free", "unexpected plan/quota");
    apiKey = first.json.key;

    const second = await postJson(server1.base, "/v1/keys", { email: "regression@example.com" });
    assert(second.res.status === 409, `duplicate signup expected 409, got ${second.res.status}`);
    assert(/already has a key/i.test(second.json?.error || ""), "duplicate signup error message missing");
  });

  const authHeaders = () => ({ authorization: `Bearer ${apiKey}` });

  await check("POST /v1/render: HTML input → PDF", async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/render", { html: HTML_FIXTURE, format: "pdf" }, authHeaders());
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("application/pdf"), `unexpected content-type ${type}`);
    assert(/^\d+\/200$/.test(res.headers.get("x-renderdock-quota") || ""), "missing/invalid quota header");
    assertPdf(buf, "api html pdf");
  });

  await check("POST /v1/render: HTML input → PNG screenshot", async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/render", { html: HTML_FIXTURE, format: "png" }, authHeaders());
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("image/png"), `unexpected content-type ${type}`);
    assertPng(buf, "api html png", { exactWidth: 1280, minHeight: 200 });
  });

  await check(`POST /v1/render: URL input (${TEST_URL}) → PDF`, async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/render", { url: TEST_URL, format: "pdf" }, authHeaders());
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("application/pdf"), `unexpected content-type ${type}`);
    assertPdf(buf, "api url pdf", 1500);
  });

  await check(`POST /v1/render: URL input (${TEST_URL}) → PNG screenshot`, async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/render", { url: TEST_URL, format: "png" }, authHeaders());
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("image/png"), `unexpected content-type ${type}`);
    assertPng(buf, "api url png", { exactWidth: 1280, minHeight: 400 });
  });

  await check("POST /v1/render: private URL is rejected (SSRF guard)", async () => {
    const { res, json } = await postJson(server1.base, "/v1/render", { url: `${server1.base}/healthz`, format: "pdf" }, authHeaders());
    assert(res.status === 400, `expected 400, got ${res.status}`);
    assert(/private/i.test(json?.error || ""), `expected private-ip error, got ${JSON.stringify(json)}`);
  });

  await check("POST /v1/tool-invoice: PDF + CORS headers", async () => {
    const origin = "https://renderdock.dev";
    const { res, buf, type } = await postJson(
      server1.base,
      "/v1/tool-invoice",
      { invoice, format: "pdf" },
      { origin }
    );
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("application/pdf"), `unexpected content-type ${type}`);
    assert(/invoice\.pdf/.test(res.headers.get("content-disposition") || ""), "missing invoice.pdf disposition");
    assert(res.headers.get("access-control-allow-origin") === origin, "missing CORS header for renderdock.dev");
    assertPdf(buf, "tool invoice pdf", 3000);
  });

  await check("POST /v1/tool-certificate: PDF", async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/tool-certificate", { certificate: CERTIFICATE, format: "pdf" });
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("application/pdf"), `unexpected content-type ${type}`);
    assert(/certificate\.pdf/.test(res.headers.get("content-disposition") || ""), "missing certificate.pdf disposition");
    assertPdf(buf, "tool certificate pdf", 2000);
  });

  let ogLightHttp;
  await check("POST /v1/tool-og (light): 1200×630 PNG", async () => {
    const { res, buf, type } = await postJson(server1.base, "/v1/tool-og", { ...OG, style: "light" });
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("image/png"), `unexpected content-type ${type}`);
    assert(/og-image\.png/.test(res.headers.get("content-disposition") || ""), "missing og-image.png disposition");
    assertPng(buf, "tool og light", { exactWidth: 1200, exactHeight: 630 });
    ogLightHttp = buf;
  });

  await check("free tools rate limit: 4th request in a minute → 429", async () => {
    const { res, json } = await postJson(server1.base, "/v1/tool-og", { ...OG, style: "dark" });
    assert(res.status === 429, `expected 429, got ${res.status}`);
    assert(/rate limit/i.test(json?.error || ""), `unexpected error: ${JSON.stringify(json)}`);
  });

  await stopServer(server1);

  /* --- HTTP API checks against isolated server #2 (fresh tool rate window) --- */
  const server2 = await startServer();
  servers.push(server2);

  await check("POST /v1/tool-og (dark): 1200×630 PNG, differs from light", async () => {
    const { res, buf, type } = await postJson(server2.base, "/v1/tool-og", { ...OG, style: "dark" });
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("image/png"), `unexpected content-type ${type}`);
    assertPng(buf, "tool og dark", { exactWidth: 1200, exactHeight: 630 });
    assert(ogLightHttp && Buffer.compare(ogLightHttp, buf) !== 0, "light and dark HTTP OG images are identical");
  });

  await check("POST /v1/tool-render: markdown → PDF", async () => {
    const { res, buf, type } = await postJson(server2.base, "/v1/tool-render", { markdown: MARKDOWN_FIXTURE, format: "pdf" });
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("application/pdf"), `unexpected content-type ${type}`);
    assert(/document\.pdf/.test(res.headers.get("content-disposition") || ""), "missing document.pdf disposition");
    assertPdf(buf, "tool render pdf", 2000);
  });

  await check("POST /v1/tool-render: markdown → PNG", async () => {
    const { res, buf, type } = await postJson(server2.base, "/v1/tool-render", { markdown: MARKDOWN_FIXTURE, format: "png" });
    assert(res.status === 200, `status ${res.status}: ${buf.toString().slice(0, 200)}`);
    assert(type.startsWith("image/png"), `unexpected content-type ${type}`);
    assert(/document\.png/.test(res.headers.get("content-disposition") || ""), "missing document.png disposition");
    assertPng(buf, "tool render png", { exactWidth: 1280, minHeight: 300 });
  });

  await stopServer(server2);
  servers.pop();
} finally {
  await browser.close().catch(() => {});
  for (const server of servers) await stopServer(server).catch(() => {});
}

const failed = results.filter(([status]) => status === "FAIL").length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed > 0 ? 1 : 0);
