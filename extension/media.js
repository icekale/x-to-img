// Validate a snapshot both at the page boundary and in the extension worker.
const XinkMedia = (() => {
  "use strict";

  const maxBytes = 80 * 1024 * 1024;
  const validId = id => typeof id === "string" && /^[a-z0-9-]{1,96}$/i.test(id);

  function request({ id, url, limit = maxBytes }) {
    if (!validId(id) || typeof url !== "string" || url.length > 8192 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > maxBytes) return null;
    let parsed;
    try { parsed = new URL(url); }
    catch { return null; }
    if (parsed.protocol !== "https:" || parsed.port || parsed.username || parsed.password) return null;
    if (parsed.hostname !== "ton.twitter.com" && !/(^|\.)twimg\.com$/i.test(parsed.hostname)) return null;
    parsed.hash = "";
    return { id, url: parsed.href, limit };
  }

  return { port: "x2img-media-fetch-v1", request, validId };
})();
