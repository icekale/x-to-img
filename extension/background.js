importScripts("translation.js", "media.js");

chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
// The options tab may close immediately after saving. Only the worker can
// reliably notify content scripts about changes to trusted storage.
chrome.storage.local.onChanged.addListener(async changes => {
  if (!changes["x2img-translation-v1"] && !changes["x2img-language"]) return;
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "x2img-refresh-translation" }).catch(() => {});
  }
});
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type === "xink-export-template") {
    const key = "xink-export-template-v1";
    const writing = Object.hasOwn(message, "value");
    if (writing && (typeof message.value !== "string" || message.value.length > 4000)) {
      respond(false);
      return;
    }
    const request = writing
      ? chrome.storage.local.set({ [key]: message.value }).then(() => true)
      : chrome.storage.local.get(key).then(data => data[key] || "");
    request.then(respond, () => respond(null));
    return true;
  }
  if (message?.type === "xink-reading-cache") {
    X2Translation.diskCache(message, sender.tab?.incognito).then(respond, () => respond(null));
    return true;
  }
  if (message?.type === "xink-reading-author") {
    X2Translation.setAuthor(message).then(() => respond({ ok: true }), err => respond({ error: err.message }));
    return true;
  }
  if (message?.type === "xink-add-term") {
    X2Translation.addTerm(message).then(() => respond({ ok: true }), err => respond({ error: err.message }));
    return true;
  }
  if (message?.type === "x2img-translation-target") {
    X2Translation.remember(message.target).then(() => respond(true), () => respond(false));
    return true;
  }
  if (message?.type === "x2img-translation-settings") {
    const params = new URLSearchParams({
      page: message.page === "translate" ? "translate" : "ai",
      lang: message.lang === "en" ? "en" : "zh",
      theme: ["light", "dim", "black"].includes(message.theme) ? message.theme : "auto",
    });
    chrome.tabs.create({ url: chrome.runtime.getURL(`translation.html?${params}`) }).then(() => respond(true), () => respond(false));
    return true;
  }
  if (message?.type === "xink-filter-usage") {
    X2Translation.filterUsage().then(respond, () => respond(null));
    return true;
  }
  if (message?.type !== "x2img-translation-config") return;
  X2Translation.load().then(X2Translation.publicConfig).then(respond).catch(() => respond(null));
  return true;
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "x2img-translation") return;
  const controller = new AbortController();
  port.onDisconnect.addListener(() => controller.abort());
  port.onMessage.addListener(async function receive(job) {
    port.onMessage.removeListener(receive);
    try {
      const config = await X2Translation.load();
      const result = await X2Translation.run(config, job, controller.signal, (delta) => {
        if (!controller.signal.aborted) port.postMessage({ delta });
      });
      if (!controller.signal.aborted) port.postMessage({ result });
    } catch (err) {
      if (!controller.signal.aborted) port.postMessage({ error: err?.message || "请求失败，请重试" });
    }
  });
});

const CHUNK_BYTES = 192 * 1024;

function encodeChunk(bytes) {
  if (typeof bytes.toBase64 === "function") return bytes.toBase64();
  let binary = "";
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  }
  return btoa(binary);
}

async function streamResponse(port, { id, url, limit }, controller) {
  const response = await fetch(url, {
    method: "GET",
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    cache: "no-store",
    signal: controller.signal,
  });
  if (response.redirected || response.url !== url) throw new Error("blocked-redirect");
  if (!response.ok) {
    port.postMessage({ type: "done", id, status: response.status });
    return;
  }
  const length = Number(response.headers.get("content-length"));
  if (length > limit) throw new Error("too-large");

  let received = 0;
  const reader = response.body?.getReader();
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > limit) throw new Error("too-large");
      for (let start = 0; start < value.byteLength; start += CHUNK_BYTES) {
        port.postMessage({ type: "chunk", id, data: encodeChunk(value.subarray(start, start + CHUNK_BYTES)) });
      }
    }
  }
  port.postMessage({
    type: "done",
    id,
    status: response.status,
    contentType: response.headers.get("content-type") || "",
  });
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== XinkMedia.port) return;
  let active = null;

  port.onMessage.addListener((message) => {
    if (message?.type === "abort" && active?.id === message.id) {
      active.controller.abort();
      return;
    }
    if (message?.type !== "fetch" || active) return;
    const request = XinkMedia.request(message);
    if (!request) return port.disconnect();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new DOMException("timeout", "TimeoutError")), 60000);
    active = { id: request.id, controller };
    streamResponse(port, request, controller)
      .catch((err) => {
        const timeout = controller.signal.reason?.name === "TimeoutError";
        if (!controller.signal.aborted || timeout) {
          try {
            const error = timeout ? "timeout" : ["blocked-redirect", "too-large"].includes(err?.message) ? err.message : "network";
            port.postMessage({ type: "error", id: request.id, error });
          } catch {
            /* receiver closed the port */
          }
        }
      })
      .finally(() => {
        clearTimeout(timer);
        controller.abort();
        active = null;
      });
  });

  port.onDisconnect.addListener(() => active?.controller.abort());
});
