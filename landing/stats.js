/* First-party anonymous pageview counter — no cookies, no IP storage. */
(function () {
  "use strict";
  try {
    fetch("https://api.renderdock.dev/v1/pv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        host: location.hostname,
        path: location.pathname,
        ref: document.referrer
      }),
      keepalive: true
    }).catch(function () {});
  } catch (e) {}
})();
