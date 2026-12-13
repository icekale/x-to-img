(() => {
  "use strict";

  // Chrome APIs are available only in this isolated world. The shared script
  // runs in MAIN so it can read X's React-owned DOM state.
  const CHANNEL = "x2img-extension-v1";
  const REQUEST_EVENT = "x2img-extension-request";
  const RESPONSE_EVENT = "x2img-extension-response";
  const POPUP_EVENT = "x2img-popup-command";
  const activeFetches = new Map();
  const popupCommands = new WeakSet();

  // Only events dispatched here may reach the MAIN menu listener. The
  // isolated world retains the event identity, with no token in the DOM.
  document.addEventListener(POPUP_EVENT, event => {
    if (!popupCommands.delete(event)) event.stopImmediatePropagation();
  }, true);

  function popupCommand(index = null) {
    const event = new CustomEvent(POPUP_EVENT, { detail: index, cancelable: true });
    popupCommands.add(event);
    return !document.dispatchEvent(event);
  }

  function respond(id, payload) {
    document.dispatchEvent(
      new CustomEvent(RESPONSE_EVENT, {
        detail: { channel: CHANNEL, id, ...payload },
      })
    );
  }

  function decodeChunk(value) {
    if (typeof Uint8Array.fromBase64 === "function") return Uint8Array.fromBase64(value);
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }

  function fetchMedia(data) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      const port = chrome.runtime.connect({ name: XinkMedia.port });
      let received = 0;
      let settled = false;

      const finish = (error, result) => {
        if (settled) return;
        settled = true;
        activeFetches.delete(data.id);
        try {
          port.disconnect();
        } catch {
          /* already disconnected */
        }
        if (error) reject(error);
        else resolve(result);
      };

      port.onMessage.addListener((message) => {
        if (message?.id !== data.id || settled) return;
        if (message.type === "chunk") {
          try {
            const bytes = decodeChunk(message.data);
            received += bytes.byteLength;
            if (received > data.limit) throw new Error("too-large");
            chunks.push(bytes);
          } catch (err) {
            try {
              port.postMessage({ type: "abort", id: data.id });
            } catch {
              /* port was already closed */
            }
            finish(err);
          }
          return;
        }
        if (message.type === "done") {
          finish(null, {
            type: "fetch",
            ok: true,
            status: Number(message.status) || 0,
            response: new Blob(chunks, { type: String(message.contentType || "") }),
            finalUrl: data.url,
          });
          return;
        }
        if (message.type === "error") finish(new Error(String(message.error || "network")));
      });

      port.onDisconnect.addListener(() => {
        if (!settled) finish(new Error(chrome.runtime.lastError?.message || "network"));
      });
      activeFetches.set(data.id, () => {
        try {
          port.postMessage({ type: "abort", id: data.id });
        } catch {
          /* port was already closed */
        }
        finish(new Error("aborted"));
      });
      try {
        port.postMessage({ type: "fetch", ...data });
      } catch (err) {
        finish(err);
      }
    });
  }

  document.addEventListener(REQUEST_EVENT, (event) => {
    const data = event.detail;
    if (data?.channel !== CHANNEL || !XinkMedia.validId(data.id)) return;
    if (data.type === "fetch-abort") {
      activeFetches.get(data.id)?.();
      return;
    }
    if (data.type !== "fetch" || activeFetches.has(data.id)) return;
    const request = XinkMedia.request(data);
    if (!request) return respond(data.id, { type: "fetch", ok: false, error: "blocked-url" });
    // One card may include an avatar, four photos, a poster, a quote and a link.
    if (activeFetches.size >= 12) return respond(request.id, { type: "fetch", ok: false, error: "busy" });
    fetchMedia(request)
      .then(result => respond(request.id, result))
      .catch(error => {
        const reason = ["too-large", "blocked-redirect", "blocked-url", "timeout", "aborted"].includes(error.message) ? error.message : "network";
        respond(request.id, { type: "fetch", ok: false, error: reason });
      });
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id) return;
    if (message?.type === "x2img-menus") {
      const { xinkLang, xinkTheme } = document.documentElement.dataset;
      sendResponse({
        ready: popupCommand(),
        lang: xinkLang === "en" ? "en" : "zh",
        theme: ["light", "dim", "black"].includes(xinkTheme) ? xinkTheme : "light",
      });
    } else if (message?.type === "x2img-menu" && [0, 1, 2].includes(message.index)) {
      sendResponse({ ok: popupCommand(message.index) });
    }
  });
})();
