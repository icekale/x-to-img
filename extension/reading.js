// Translate only the main body marked by the timeline script. Keep service
// configuration and requests in the isolated world / userscript sandbox.
function initReadingTranslation(options) {
  "use strict";
  const { translateText, protect, readPost, notify, addTerm } = options;
  const selector = 'article[data-testid="tweet"] :is([data-testid="tweetText"],[data-xink-full])[data-xink-reading]';
  const bodies = '[data-testid="tweetText"], [data-xink-full], [data-testid="twitterArticleRichTextView"], .x-article-body, [data-testid="twitterArticleReadView"] .public-DraftEditor-content[contenteditable="false"]';
  const rows = new Map();
  const queue = new Set();
  const pending = new Map();
  let config;
  let running = 0;

  function language(node, text) {
    const tag = node.lang.toLowerCase().split("-")[0];
    if (tag === "in") return "id";
    if (tag && !["und", "zxx", "qme"].includes(tag)) return tag;
    if (/[ぁ-ヿ]/u.test(text)) return "ja";
    if (/[가-힣]/u.test(text)) return "ko";
    if (/\p{Script=Han}/u.test(text)) return "zh";
    return "";
  }

  function sameLanguage(node, text, target) {
    const from = language(node, text);
    if (from !== target.split("-")[0]) return false;
    if (from !== "zh") return true;
    const tag = node.lang.toLowerCase();
    if (/-(hant|tw|hk|mo)\b/.test(tag)) return target === "zh-Hant";
    if (/-(hans|cn|sg)\b/.test(tag)) return target === "zh-Hans";
    // Generic zh tags often contain English brands, URLs and handles.
    if (/[這個為與們說發會國裡對實後從學關時體開頭臺灣網絡軟體機愛還點讀見長轉譯書數據畫萬電腦應該]/u.test(text)) return target === "zh-Hant";
    if (/[这个为与们说发会国里对实后从学关时体开头台湾网络软件机爱还点读见长转译书数据画万电脑应该]/u.test(text)) return target === "zh-Hans";
    return true;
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
    if (!rows.size) syncObserver();
    observer.unobserve(node);
  }

  function valid(node, row) {
    return rows.get(node) === row && node.isConnected && node.closest("article")?.dataset.xinkPost === row.id &&
      (Boolean(row.fullText) || node.dataset.xinkReading === row.id) &&
      node.textContent === row.original && node.lang === row.lang && !node.closest('[data-x2img-folded], [contenteditable="true"], [data-testid="quoteTweet"]');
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
      toggle.textContent = `${error.message || "翻译失败"} · 点击重试`;
      toggle.title = error.message;
      toggle.onclick = (event) => {
        if (!event.isTrusted || !valid(node, row)) return;
        panel.remove();
        row.panel = null;
        translate(node, row, row.manual);
      };
      return;
    }
    function paint(show) {
      body.hidden = !show;
      node.toggleAttribute("data-xink-original-hidden", show && !config.bilingual);
      toggle.textContent = show ? (config.bilingual ? "收起译文" : "显示原文") : "显示译文";
      toggle.setAttribute("aria-expanded", String(show));
    }
    row.toggle = toggle.onclick = () => paint(body.hidden);
    paint(true);
  }

  function bodyText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("img").forEach(image => image.replaceWith(image.alt));
    return copy.textContent.trim();
  }

  async function translate(node, row, manual = false) {
    const text = row.fullText || bodyText(node);
    const from = language(node, text);
    if (!text) return;
    if (!manual && sameLanguage(node, text, config.target)) return;
    const protectedText = protect(text, config.target);
    row.fingerprint = protectedText.fingerprint;
    if (!protectedText.hasWords) {
      if (manual) notify("没有需要翻译的文字");
      return;
    }
    const controller = new AbortController();
    row.manual = manual;
    row.controller = controller;
    const button = node.closest("article")?.querySelector("[data-xink-translate]");
    button?.setAttribute("aria-busy", "true");
    if (button) button.title = "取消翻译";
    const { signal } = controller;
    try {
      const type = manual ? "manual-translation" : "reading";
      const result = await translateText(text, protectedText, { ...config, type }, signal, () => {}, from);
      if (signal.aborted || !valid(node, row)) return;
      row.text = text;
      row.result = result;
      if (result.trim() !== text) display(node, row, result);
      else if (manual) notify("译文与原文相同");
    } catch (error) {
      if (!signal.aborted && valid(node, row)) display(node, row, "", error);
    } finally {
      row.controller = null;
      if (button?.dataset.tweetId === row.id && !rows.get(node)?.controller) {
        button.removeAttribute("aria-busy");
        button.title = "翻译贴文";
      }
    }
  }

  document.addEventListener("click", async event => {
    const button = event.target.closest?.("button[data-xink-translate]");
    if (!event.isTrusted || !config?.manual || !button) return;
    event.preventDefault();
    event.stopPropagation();
    const article = button.closest('article[data-testid="tweet"]:not([data-x2img-folded])');
    const control = button.parentElement.querySelector("[data-x2img-summary]");
    const id = button.dataset.tweetId;
    if (!id || article?.dataset.xinkPost !== id || control?.dataset.tweetId !== id) return;
    const current = [...rows.entries()].find(([node, row]) => article.contains(node) && row.id === id && row.controller);
    if (current) {
      clearTimeout(current[1].timer);
      queue.delete(current[0]);
      current[1].controller.abort();
      return;
    }
    if (pending.has(button)) return pending.get(button).abort();
    const controller = new AbortController();
    pending.set(button, controller);
    try {
      let node = article.querySelector(`[data-xink-reading="${CSS.escape(id)}"]`);
      let fullText;
      if (!node || article.querySelector('[data-testid="twitterArticleRichTextView"], .x-article-body, [data-testid="twitterArticleReadView"]')) {
        const post = await readPost(control, controller.signal);
        if (controller.signal.aborted || !button.isConnected || article.dataset.xinkPost !== id) return;
        node = article.querySelector("[data-x2img-source]");
        if (!node || post.truncated || !post.text?.trim()) throw new Error("正文仍有折叠，请打开贴文详情再翻译");
        fullText = post.text.trim();
      }
      if (!node.isConnected || article.hasAttribute("data-x2img-folded")) return;
      let row = rows.get(node);
      if (!row || !valid(node, row) || row.fullText !== fullText) {
        clear(node);
        row = { id, original: node.textContent, lang: node.lang, fullText };
        rows.set(node, row);
        syncObserver();
      }
      if (!valid(node, row)) return clear(node);
      if (row.controller) return;
      if (row.toggle) return row.toggle();
      row.result = null;
      row.panel?.remove();
      row.panel = null;
      await translate(node, row, true);
    } catch (error) {
      if (!controller.signal.aborted) notify(error.message);
    } finally {
      if (pending.get(button) === controller) pending.delete(button);
    }
  }, true);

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
    if (config.enabled && row.visible && !document.hidden && !row.panel && !row.controller && !row.result) {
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
    if (row && valid(node, row)) return;
    clear(node);
    if (!config.enabled || !node.isConnected || !node.matches(selector)) return;
    rows.set(node, { id: node.dataset.xinkReading, original: node.textContent, lang: node.lang });
    observer.observe(node);
  }
  const changes = new MutationObserver((records) => {
    if (!config.enabled && !rows.size && !selection) return;
    let removed = false;
    for (const record of records) {
      if (record.removedNodes.length) removed = true;
      if (record.attributeName === "data-xink-post" || record.attributeName === "data-x2img-folded") {
        for (const node of record.target.querySelectorAll(bodies)) {
          const row = rows.get(node);
          if (row && !valid(node, row)) clear(node);
        }
      }
      const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      const source = target?.closest(bodies);
      if (source) track(source);
      if (!config.enabled) continue;
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) track(node);
        node.querySelectorAll(selector).forEach(track);
      }
    }
    if (removed) for (const node of rows.keys()) if (!node.isConnected) clear(node);
    if (selection && !selection.valid()) dismissSelection();
  });
  document.addEventListener("visibilitychange", () => {
    // Pause queued work. Discarding an already sent request could bill it twice.
    for (const [node, row] of rows) schedule(node, row);
  });

  let selection;
  function syncObserver() {
    if (config?.enabled || rows.size || selection) {
      changes.observe(document.body, { subtree: true, childList: true, characterData: true,
        attributeFilter: ["data-xink-reading", "data-xink-post", "data-x2img-folded", "lang"] });
    } else changes.disconnect();
  }

  function dismissSelection() {
    if (!selection) return;
    selection?.controller.abort();
    selection?.host.remove();
    selection = null;
    syncObserver();
  }

  function showSelection() {
    const selected = window.getSelection();
    if (!selected?.rangeCount || selected.isCollapsed) {
      if (!selection?.started) dismissSelection();
      return;
    }
    if (selection?.host.shadowRoot.contains(selected.anchorNode) || selection?.host.shadowRoot.activeElement) return;
    dismissSelection();
    const range = selected.getRangeAt(0);
    const start = range.startContainer;
    const element = start.nodeType === Node.ELEMENT_NODE ? start : start.parentElement;
    const source = element?.closest(bodies);
    const article = source?.closest('article[data-testid="tweet"]');
    const id = article?.dataset.xinkPost;
    if (!id || !source.contains(range.endContainer) || element.isContentEditable ||
        source.closest('[data-testid="quoteTweet"], [data-x2img-folded], [data-xink-translation], [data-x2img-result]')) return;
    const text = selected.toString().trim();
    if (!text || !/\p{L}/u.test(text)) return;
    const rect = range.getBoundingClientRect();
    if (!rect.height || rect.bottom < 0 || rect.top > innerHeight) return;
    const host = document.createElement("div");
    host.dataset.xinkSelection = "1";
    host.style.cssText = "position:fixed;z-index:2147483647;max-width:min(390px,calc(100vw - 24px));max-height:65dvh;overflow:auto;overscroll-behavior:contain;background:#15202b;color:white;border-radius:16px;box-shadow:0 3px 18px #0003;font:15px/1.5 TwitterChirp,system-ui,sans-serif";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      button{cursor:pointer;background:none;border:0;font:inherit;font-weight:600;color:#fff;padding:9px 14px;border-radius:18px}
      button:hover{background:#ffffff20}button:disabled{opacity:.7}
      section{max-height:35vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;padding:0 14px 12px;user-select:text}
      input{margin:6px 0 12px 12px;border:1px solid #8899a6;border-radius:10px;background:none;color:inherit;font:inherit;padding:8px;max-width:55%}
      </style><button type="button">翻译选中内容</button><button hidden type="button">复制</button><button type="button">加术语</button><button type="button" aria-label="关闭">✕</button><section hidden dir="auto" role="status"></section>
      <form hidden><input required maxlength="200" aria-label="译词" placeholder="输入指定译词"><button>保存</button></form>`;
    const [translate, copy, term, close] = root.querySelectorAll("button");
    const output = root.querySelector("section");
    const controller = new AbortController();
    const original = source.textContent;
    const valid = () => !controller.signal.aborted && source.isConnected && article.dataset.xinkPost === id &&
      source.textContent === original && !article.hasAttribute("data-x2img-folded");
    const state = { host, controller, valid, started: false };
    selection = state;
    syncObserver();
    const initialTop = source.getBoundingClientRect().top;
    const place = () => {
      const viewport = window.visualViewport;
      const bottom = (viewport?.height || innerHeight) + (viewport?.offsetTop || 0);
      const y = source.getBoundingClientRect().top - initialTop;
      if (rect.bottom + y < 0 || rect.top + y > bottom) return dismissSelection();
      const left = Math.max(12, Math.min(rect.left, innerWidth - host.offsetWidth - 12));
      const top = rect.bottom + y + 8 + host.offsetHeight < bottom ? rect.bottom + y + 8 : rect.top + y - host.offsetHeight - 8;
      host.style.left = `${left}px`;
      host.style.top = `${Math.max(10, Math.min(top, bottom - host.offsetHeight - 10))}px`;
    };
    const form = root.querySelector("form");
    const input = form.querySelector("input");
    term.hidden = /[=\r\n]/.test(text) || text.length > 200;
    term.onclick = () => {
      state.started = true;
      form.hidden = !form.hidden;
      if (!form.hidden) input.focus({ preventScroll: true });
      place();
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!valid() || !event.isTrusted || input.disabled) return;
      input.disabled = true;
      try {
        await addTerm({ target: config.target, source: text, replacement: input.value });
        if (selection === state) dismissSelection();
      }
      catch (error) { notify(error.message); input.disabled = false; }
    };
    host.addEventListener("keydown", event => event.stopPropagation());
    host.onmousedown = event => { if (event.composedPath()[0].matches?.("button")) event.preventDefault(); };
    close.onclick = dismissSelection;
    translate.onclick = async event => {
      if (!event.isTrusted || !valid() || translate.disabled) return;
      state.started = true;
      translate.disabled = true;
      translate.textContent = "正在翻译…";
      try {
        const job = { ...config, type: "selection-translation" };
        const result = await translateText(text, protect(text, config.target), job, controller.signal, () => {});
        if (!valid()) return;
        output.textContent = result;
        translate.textContent = "译文";
        copy.hidden = false;
        copy.onclick = async event => {
          if (!event.isTrusted) return;
          try { await navigator.clipboard.writeText(result); notify("已复制译文"); }
          catch { notify("复制失败，请手动选择译文复制"); }
        };
      } catch (error) {
        if (!valid()) return;
        output.textContent = error.message;
        translate.disabled = false;
        translate.textContent = "重试翻译";
      }
      output.hidden = false;
      place();
    };
    document.body.append(host);
    place();
    const opts = { signal: controller.signal, capture: true };
    document.addEventListener("pointerdown", event => { if (event.target !== host) dismissSelection(); }, opts);
    document.addEventListener("keydown", event => { if (event.key === "Escape") dismissSelection(); }, opts);
    window.addEventListener("scroll", event => { if (event.target !== host) place(); }, opts);
    window.addEventListener("resize", place, opts);
    window.visualViewport?.addEventListener("resize", place, opts);
  }

  function refreshTerms() {
    for (const [node, row] of [...rows]) {
      if (row.fingerprint === undefined) continue;
      const text = row.fullText || bodyText(node);
      if (protect(text, config.target).fingerprint !== row.fingerprint) {
        clear(node);
        track(node);
      }
    }
  }

  function configure(next) {
    if (JSON.stringify(config) === JSON.stringify(next)) return;
    changes.disconnect();
    document.removeEventListener("selectionchange", showSelection);
    dismissSelection();
    for (const controller of pending.values()) controller.abort();
    pending.clear();
    for (const node of rows.keys()) clear(node);
    config = next;
    document.documentElement.toggleAttribute("data-xink-manual", config.manual);
    if (config.selection) document.addEventListener("selectionchange", showSelection);
    syncObserver();
    if (config.enabled) document.querySelectorAll(selector).forEach(track);
  }
  function existing(node, text) {
    const row = rows.get(node);
    return row && valid(node, row) && row.text === text ? row.result : null;
  }
  return { configure, refreshTerms, existing, language, sameLanguage };
}
