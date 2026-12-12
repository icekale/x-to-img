// Translate only the main body marked by the timeline script. Keep service
// configuration and requests in the isolated world / userscript sandbox.
function initReadingTranslation(options) {
  "use strict";
  const { translateText, protect } = options;
  const selector = 'article[data-testid="tweet"] :is([data-testid="tweetText"],[data-xink-full])[data-xink-reading]';
  const rows = new Map();
  const queue = new Set();
  let config;
  let running = 0;

  function language(node, text) {
    const tag = node.lang.toLowerCase().split("-")[0];
    if (tag && tag !== "und" && tag !== "zxx") return tag;
    if (/[ぁ-ヿ]/u.test(text)) return "ja";
    if (/[가-힣]/u.test(text)) return "ko";
    if (/\p{Script=Han}/u.test(text)) return "zh";
    return "";
  }

  function clear(node) {
    const row = rows.get(node);
    if (!row) return;
    clearTimeout(row.timer);
    row.controller?.abort();
    row.panel?.remove();
    node.removeAttribute("data-xink-original-hidden");
    queue.delete(node);
    rows.delete(node);
    observer.unobserve(node);
  }

  function valid(node, row) {
    return rows.get(node) === row && node.isConnected && node.dataset.xinkReading === row.id &&
      node.textContent === row.original && !node.closest('[data-x2img-folded], [contenteditable="true"], [data-testid="quoteTweet"]');
  }

  function display(node, row, result, error) {
    const panel = document.createElement("div");
    panel.dataset.xinkTranslation = row.id;
    panel.style.cssText = "margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;cursor:text";
    panel.style.font = getComputedStyle(node).font;
    panel.style.color = getComputedStyle(node).color;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.style.cssText = "display:block;padding:4px 0;border:0;background:transparent;color:#1d9bf0;cursor:pointer;font:500 14px/1.4 TwitterChirp,sans-serif";
    const body = document.createElement("div");
    body.dir = "auto";
    body.lang = config.target;
    body.textContent = result;
    panel.append(toggle, body);
    panel.onclick = (event) => event.stopPropagation();
    row.panel = panel;
    node.after(panel);
    if (error) {
      toggle.textContent = "翻译失败，点击重试";
      toggle.title = error.message;
      toggle.onclick = (event) => {
        if (!event.isTrusted || !valid(node, row)) return;
        panel.remove();
        row.panel = null;
        queue.add(node);
        drain();
      };
      return;
    }
    function paint(show) {
      body.hidden = !show;
      node.toggleAttribute("data-xink-original-hidden", show && !config.bilingual);
      toggle.textContent = show ? (config.bilingual ? "收起译文" : "显示原文") : "显示译文";
      toggle.setAttribute("aria-expanded", String(show));
    }
    toggle.onclick = () => paint(body.hidden);
    paint(true);
  }

  async function translate(node, row) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("img").forEach((image) => image.replaceWith(image.alt));
    const text = copy.textContent.trim();
    const from = language(node, text);
    if (!text || from === config.target.split("-")[0]) return;
    const protectedText = protect(text);
    if (!protectedText.hasWords) return;
    const controller = new AbortController();
    row.controller = controller;
    const { signal } = controller;
    try {
      const result = await translateText(text, protectedText, { ...config, type: "reading" }, signal, () => {}, from);
      if (signal.aborted || !valid(node, row)) return;
      row.text = text;
      row.result = result;
      if (result.trim() !== text) display(node, row, result);
    } catch (error) {
      if (!signal.aborted && valid(node, row)) display(node, row, "", error);
    } finally {
      row.controller = null;
    }
  }

  function drain() {
    if (document.hidden) return;
    for (const node of queue) {
      if (running >= 2) break;
      queue.delete(node);
      const row = rows.get(node);
      if (!row?.visible || row.panel || row.controller || !valid(node, row)) continue;
      running++;
      translate(node, row).finally(() => { running--; drain(); });
    }
  }
  function schedule(node, row) {
    clearTimeout(row.timer);
    queue.delete(node);
    if (row.visible && !document.hidden && !row.panel && !row.controller && !row.result) {
      row.timer = setTimeout(() => { queue.add(node); drain(); }, 550);
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const node = entry.target;
      const row = rows.get(node);
      if (!row) continue;
      row.visible = entry.isIntersecting && entry.intersectionRect.height > 0;
      schedule(node, row);
    }
  });

  function track(node) {
    const row = rows.get(node);
    if (row && valid(node, row) && row.lang === node.lang) return;
    clear(node);
    if (!node.isConnected || !node.matches(selector)) return;
    rows.set(node, { id: node.dataset.xinkReading, original: node.textContent, lang: node.lang });
    observer.observe(node);
  }
  const changes = new MutationObserver((records) => {
    let removed = false;
    for (const record of records) {
      if (record.removedNodes.length) removed = true;
      const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      const source = target?.closest('[data-testid="tweetText"], [data-xink-full]');
      if (source) track(source);
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) track(node);
        node.querySelectorAll(selector).forEach(track);
      }
    }
    if (removed) for (const node of rows.keys()) if (!node.isConnected) clear(node);
  });
  document.addEventListener("visibilitychange", () => {
    // Pause queued work. Discarding an already sent request could bill it twice.
    for (const [node, row] of rows) schedule(node, row);
  });
  function configure(next) {
    if (JSON.stringify(config) === JSON.stringify(next)) return;
    changes.disconnect();
    for (const node of rows.keys()) clear(node);
    config = next;
    if (!config?.enabled) return;
    changes.observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-xink-reading", "lang"] });
    document.querySelectorAll(selector).forEach(track);
  }
  function existing(node, text) {
    const row = rows.get(node);
    return row && valid(node, row) && row.text === text ? row.result : null;
  }
  return { configure, existing, language };
}
