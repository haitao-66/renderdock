// Cloudflare Pages Function: waitlist signup endpoint.
// Forwards to the RenderDock API (https://api.renderdock.dev/v1/waitlist),
// which stores signups in its SQLite database. Falls back to 503 so the
// frontend can use the mailto fallback when the API is unreachable.
export async function onRequestPost(context) {
  const { request } = context;

  let email = "";
  try {
    const body = await request.json();
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    email = "";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return new Response(JSON.stringify({ ok: false, error: "invalid email" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  try {
    const res = await fetch("https://api.renderdock.dev/v1/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error("upstream " + res.status);
    const data = await res.json();
    return new Response(JSON.stringify({ ok: true, waitlist: data.waitlist }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "storage unreachable" }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }
}
