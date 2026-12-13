importScripts("translation.js", "library-store.js");

chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
// The options tab may close immediately after saving. Only the worker can
// reliably notify content scripts about changes to trusted storage.
chrome.storage.local.onChanged.addListener(async changes => {
  const library = changes["xink-visits-v1"];
  if (library && library.oldValue?.epoch !== library.newValue?.epoch) {
    for (const tab of await chrome.tabs.query({})) {
      if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "xink-refresh-history" }).catch(() => {});
    }
  }
  if (!changes["x2img-translation-v1"] && !changes["x2img-language"]) return;
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "x2img-refresh-translation" }).catch(() => {});
  }
});
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type === "xink-library") {
    if (message.action?.type === "visit" && sender.tab?.incognito) {
      respond({ result: false });
      return;
    }
    XinkLibraryStore.request(message.action).then(result => respond({ result }), err => respond({ error: err.message }));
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

const FETCH_PORT = "x2img-media-fetch-v1";
const MAX_RESPONSE_BYTES = 80 * 1024 * 1024;
const CHUNK_BYTES = 192 * 1024;
const MEDIA_HOSTS = [/(^|\.)twimg\.com$/i, /^ton\.twitter\.com$/i];

function mediaUrl(raw) {
  try {
    const url = new URL(String(raw || ""));
    return url.protocol === "https:" && !url.username && !url.password && MEDIA_HOSTS.some((re) => re.test(url.hostname))
      ? url
      : null;
  } catch {
    return null;
  }
}

function encodeChunk(bytes) {
  let binary = "";
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  }
  return btoa(binary);
}

async function streamResponse(port, id, rawUrl, controller) {
  const url = mediaUrl(rawUrl);
  if (!url) throw new Error("blocked-url");
  const response = await fetch(url.href, {
    method: "GET",
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal: controller.signal,
  });
  if (!mediaUrl(response.url)) throw new Error("blocked-redirect");
  const length = Number(response.headers.get("content-length"));
  if (Number.isFinite(length) && length > MAX_RESPONSE_BYTES) throw new Error("too-large");

  let received = 0;
  const reader = response.body?.getReader();
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > MAX_RESPONSE_BYTES) {
        reader.cancel().catch(() => {});
        throw new Error("too-large");
      }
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
    finalUrl: response.url,
  });
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== FETCH_PORT) return;
  let active = null;

  port.onMessage.addListener((message) => {
    if (message?.type === "abort" && active?.id === message.id) {
      active.controller.abort();
      return;
    }
    if (message?.type !== "fetch" || active || !message.id) return;
    const controller = new AbortController();
    active = { id: message.id, controller };
    streamResponse(port, message.id, message.url, controller)
      .catch((err) => {
        if (!controller.signal.aborted) {
          try {
            port.postMessage({ type: "error", id: message.id, error: String(err?.message || err) });
          } catch {
            /* receiver closed the port */
          }
        }
      })
      .finally(() => {
        active = null;
      });
  });

  port.onDisconnect.addListener(() => active?.controller.abort());
});
