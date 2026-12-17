(() => {
  "use strict";

  // This file runs in the page's MAIN world. bridge.js runs in Chrome's
  // isolated world and supplies the two extension-only capabilities below.
  const CHANNEL = "x2img-extension-v1";
  const REQUEST_EVENT = "x2img-extension-request";
  const RESPONSE_EVENT = "x2img-extension-response";
  const menus = [];
  const MENU_COUNT = 2;

  function GM_addStyle(css) {
    const style = document.createElement("style");
    style.textContent = String(css || "");
    (document.head || document.documentElement).appendChild(style);
    return style;
  }

  function GM_getValue(key, fallback) {
    try {
      const raw = localStorage.getItem(String(key));
      return raw == null ? fallback : raw;
    } catch {
      return fallback;
    }
  }

  function GM_setValue(key, value) {
    try {
      localStorage.setItem(String(key), String(value));
    } catch {
      /* private mode */
    }
  }

  function GM_registerMenuCommand(_title, fn) {
    if (menus.length >= MENU_COUNT || typeof fn !== "function") return;
    menus.push(fn);
    return menus.length;
  }

  function GM_xmlhttpRequest(details) {
    const req = details || {};
    const id = crypto.randomUUID();
    let timer = 0;
    let ended = false;

    const finish = () => {
      if (ended) return false;
      ended = true;
      document.removeEventListener(RESPONSE_EVENT, onResponse);
      if (timer) clearTimeout(timer);
      return true;
    };
    const cancelFetch = () => {
      document.dispatchEvent(
        new CustomEvent(REQUEST_EVENT, {
          detail: { channel: CHANNEL, id, type: "fetch-abort" },
        })
      );
    };

    const onResponse = (event) => {
      const data = event.detail;
      if (data?.channel !== CHANNEL || data.id !== id || data.type !== "fetch") return;
      if (!finish()) return;
      if (!data.ok) {
        req.onerror?.(data.error || new Error("network"));
        return;
      }
      req.onload?.({
        status: Number(data.status) || 0,
        response: data.response,
        responseText: typeof data.response === "string" ? data.response : "",
        finalUrl: data.finalUrl || req.url,
      });
    };

    document.addEventListener(RESPONSE_EVENT, onResponse);
    const timeout = Number(req.timeout);
    if (Number.isFinite(timeout) && timeout > 0) {
      timer = window.setTimeout(() => {
        if (finish()) {
          cancelFetch();
          req.ontimeout?.(new Error("timeout"));
        }
      }, timeout);
    }
    document.dispatchEvent(
      new CustomEvent(REQUEST_EVENT, {
        detail: {
          channel: CHANNEL,
          id,
          type: "fetch",
          url: String(req.url || ""),
          limit: req.xinkLimit,
        },
      })
    );
    return {
      abort() {
        if (finish()) {
          cancelFetch();
          req.onabort?.(new Error("aborted"));
        }
      },
    };
  }

  // bridge.js authenticates the event in the capture phase. Acknowledge
  // synchronously so the popup can distinguish an uninitialized page.
  document.addEventListener("x2img-popup-command", event => {
    const index = event.detail;
    if (index === null) {
      if (menus.length === MENU_COUNT) event.preventDefault();
      return;
    }
    if (!Number.isInteger(index) || !menus[index]) return;
    menus[index]();
    event.preventDefault();
  });

  globalThis.GM_addStyle = GM_addStyle;
  globalThis.GM_getValue = GM_getValue;
  globalThis.GM_setValue = GM_setValue;
  globalThis.GM_registerMenuCommand = GM_registerMenuCommand;
  globalThis.GM_xmlhttpRequest = GM_xmlhttpRequest;
  globalThis.unsafeWindow = window;
})();
