// Translate only the main body marked by the timeline script. Keep service
// configuration and requests in the isolated world / userscript sandbox.
function initReadingTranslation(options) {
  "use strict";
  const { translateText, protect, readPost, notify, addTerm, setAuthor, englishLanguages, englishProviders } = options;
  const selector = 'article[data-testid="tweet"] :is([data-testid="tweetText"],[data-xink-full])[data-xink-reading]';
  const bodies = '[data-testid="tweetText"], [data-xink-full], [data-testid="twitterArticleRichTextView"], .x-article-body, [data-testid="twitterArticleReadView"] .public-DraftEditor-content[contenteditable="false"]';
  const rows = new Map();
  const queue = new Set();
  const pending = new Map();
  let config;
  let auto = false;
  let running = 0;

  function language(node, text) {
    const tag = node.lang.toLowerCase().split("-")[0];
    if (tag === "in") return "id";
    if (tag && !["und", "zxx", "qme"].includes(tag)) return tag;
    if (/[ぁ-ゖァ-ヺ]/u.test(text)) return "ja";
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

  function authorOf(node) {
    return node.closest('article[data-testid="tweet"]')?.dataset.xinkAuthor?.toLowerCase() || "";
  }

  function authorDialog(entry) {
    const english = entry.dataset.lang === "en";
    const t = (zh, en) => english ? en : zh;
    const author = entry.dataset.xinkAuthorPrefs;
    const article = document.querySelector(`article[data-xink-post="${CSS.escape(entry.dataset.tweetId)}"]`);
    if (!article || authorOf(article) !== author || !/^[a-z0-9_]{1,15}$/.test(author)) return;
    const previous = Object.hasOwn(config.authors, author) ? config.authors[author] : null;
    const dialog = document.createElement("dialog");
    dialog.style.cssText = "padding:0;border:none;border-radius:20px;width:min(430px,94vw);max-height:95dvh";
    const host = document.createElement("div");
    dialog.append(host);
    const root = host.attachShadow({ mode: "closed" });
    const dark = entry.dataset.theme !== "light";
    root.innerHTML = `<style>
      :host{display:block;color-scheme:${dark ? "dark" : "light"};background:${dark ? entry.dataset.theme === "black" ? "#000" : "#15202b" : "#fff"};color:${dark ? "#eff3f4" : "#0f1419"}}
      form{padding:20px;display:grid;gap:14px;font:15px/1.45 TwitterChirp,system-ui,sans-serif}strong{font-size:19px}
      label{display:grid;gap:4px}select,button{color:inherit;background:none;font:inherit;min-height:42px;border:1px solid #8395a678;border-radius:12px;padding:6px 12px;cursor:pointer}
      footer{display:flex;gap:8px;flex-wrap:wrap}button{border-radius:22px;font-weight:600}button:last-child{background:#1d9bf0;color:white;margin-left:auto}
      </style><form><strong></strong><label>${t("自动翻译", "Auto-translate")}<select name="mode"></select></label><label>${t("翻译源", "Provider")}<select name="provider"></select></label>
      <label>${t("目标语言", "Target language")}<select name="target"></select></label><label>${t("显示方式", "Display")}<select name="display"></select></label>
      <span>${t("「始终翻译」在全局自动翻译关闭时也会生效。可见正文可能发送至所选服务并产生费用。手动翻译仍可使用。", "Always overrides global auto-translation settings. Visible posts may be sent to the selected service and incur charges.")}</span>
      <output role="status"></output><footer><button type="reset">${t("恢复全局", "Reset")}</button><button type="button">${t("取消", "Cancel")}</button><button>${t("保存", "Save")}</button></footer></form>`;
    const form = root.querySelector("form");
    root.querySelector("strong").textContent = t(`@${author} 的翻译偏好`, `Translation for @${author}`);
    const choices = { mode: { always: t("始终翻译", "Always"), never: t("永不自动翻译", "Never") }, provider: availableProviders(english),
      target: english ? englishLanguages : X2Translation.languages, display: { both: t("双语对照", "Bilingual"), only: t("仅译文", "Translation only") } };
    for (const [key, list] of Object.entries(choices)) {
      const field = form.elements[key];
      field.add(new Option(t("跟随全局", "Use global setting"), ""));
      for (const [value, name] of Object.entries(list)) field.add(new Option(name, value));
      if (previous?.[key]) field.value = previous[key];
    }
    root.querySelector('[type="button"]').onclick = () => dialog.close();
    form.onreset = event => {
      event.preventDefault();
      for (const key of Object.keys(choices)) form.elements[key].value = "";
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!event.isTrusted || form.inert) return;
      form.inert = true;
      const rule = Object.fromEntries(new FormData(form));
      try {
        await setAuthor({ author, previous, rule: Object.values(rule).some(Boolean) ? rule : null });
        dialog.close();
        notify(t("翻译偏好已保存", "Translation preferences saved"));
      } catch (error) {
        form.inert = false;
        root.querySelector("output").textContent = error.message;
      }
    };
    dialog.onkeydown = event => event.stopPropagation();
    dialog.onclose = () => {
      dialog.remove();
      article.querySelector('[data-x2img-filter]')?.focus({ preventScroll: true });
    };
    document.body.append(dialog);
    dialog.showModal();
  }

  function availableProviders(english) {
    const names = english ? englishProviders : X2Translation.providers;
    return Object.fromEntries(Object.keys(config.alternatives).map(key => [key, names[key]]));
  }

  function action(label, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.style.cssText = "padding:4px 0;border:0;background:transparent;color:#1d9bf0;cursor:pointer;font:500 14px/1.4 TwitterChirp,sans-serif";
    button.textContent = label;
    button.onclick = event => { if (event.isTrusted) handler(); };
    return button;
  }

  function display(node, row, result, error) {
    const english = node.closest("article")?.dataset.xinkLang === "en";
    const t = (zh, en) => english ? en : zh;
    const panel = document.createElement("div");
    panel.dataset.xinkTranslation = row.id;
    panel.style.cssText = "margin:2px 0;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;cursor:text";
    panel.style.font = getComputedStyle(node).font;
    panel.style.color = getComputedStyle(node).color;
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;flex-wrap:wrap;gap:0 12px";
    const body = document.createElement("div");
    body.dir = "auto";
    body.lang = row.route.target;
    body.textContent = result;
    panel.append(bar, body);
    panel.onclick = event => event.stopPropagation();
    row.panel = panel;
    node.after(panel);
    function retry(provider) {
      if (!valid(node, row) || row.controller) return;
      panel.remove();
      node.removeAttribute("data-xink-original-hidden");
      Object.assign(row, { toggle: null, result: null, panel: null, temporary: provider, retry: true });
      translate(node, row, row.manual);
    }
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", t("临时切换翻译源", "Temporary provider"));
    picker.style.cssText = "font:14px TwitterChirp,system-ui;color:#1d9bf0;background:transparent;border:none;max-width:145px;cursor:pointer";
    for (const [value, name] of Object.entries(availableProviders(english))) picker.add(new Option(name, value));
    picker.value = row.used || row.route.provider;
    const change = action(t("切换", "Switch"), () => retry(picker.value));
    if (error) {
      bar.append(action(`${error.message || "翻译失败"} · ${t("点击重试", "Retry")}`, () => retry(row.temporary)), picker, change);
      return;
    }
    let bilingual = row.route.bilingual;
    const toggle = action("", () => row.toggle());
    const both = action("", () => { bilingual = !bilingual; paint(true); });
    const copy = action(t("复制", "Copy"), async () => {
      try { await navigator.clipboard.writeText(row.result); notify(t("已复制译文", "Translation copied")); }
      catch { notify(t("复制失败，请手动选择译文", "Select the translation to copy it manually")); }
    });
    const source = document.createElement("span");
    source.style.cssText = "font:14px TwitterChirp,system-ui;opacity:.75";
    const code = language(node, row.text);
    const sourceName = code === "zh" ? t("中文", "Chinese") : (english ? englishLanguages : X2Translation.languages)[code];
    function showSource() {
      const name = sourceName ? t(`翻译自${sourceName}`, `Translated from ${sourceName}`) : t("译文", "Translation");
      source.textContent = row.used && row.used !== row.route.provider ? t(`${name} · 备用 ${X2Translation.providers[row.used]}`, `${name} · Fallback: ${englishProviders[row.used]}`) : name;
    }
    showSource();
    const details = document.createElement("div");
    details.style.cssText = "align-items:center;gap:12px;flex-wrap:wrap";
    details.append(both, picker, change);
    details.hidden = true;
    const moreActions = action("···", () => {
      details.hidden = !details.hidden;
      details.style.display = details.hidden ? "none" : "flex";
      moreActions.setAttribute("aria-expanded", String(!details.hidden));
    });
    moreActions.title = t("双语对照与翻译源", "Display and provider");
    moreActions.setAttribute("aria-label", moreActions.title);
    moreActions.setAttribute("aria-expanded", "false");
    bar.append(source, toggle, action(t("重新翻译", "Translate again"), () => retry(row.temporary)), copy, moreActions);
    panel.insertBefore(details, body);
    function paint(show) {
      body.hidden = !show;
      node.toggleAttribute("data-xink-original-hidden", show && (row.parts || !bilingual));
      toggle.textContent = show ? (bilingual ? t("收起译文", "Hide translation") : t("显示原文", "Show original")) : t("显示译文", "Show translation");
      both.textContent = bilingual ? t("仅译文", "Translation only") : t("双语对照", "Bilingual");
      toggle.setAttribute("aria-expanded", String(show));
      for (const original of body.querySelectorAll('[data-original]')) original.hidden = !bilingual;
    }
    row.toggle = () => paint(body.hidden);
    if (row.parts) {
      body.replaceChildren();
      copy.disabled = true;
      const remaining = document.createElement("div");
      remaining.dir = "auto";
      remaining.dataset.untranslated = "";
      let index = 0;
      const more = action(t("翻译下一段", "Translate next"), async () => {
        if (more.disabled || !valid(node, row)) return;
        more.disabled = true;
        more.textContent = t("正在翻译…", "Translating…");
        const controller = new AbortController();
        row.controller = controller;
        try {
          const translated = await translatePart(node, row, row.parts[index], controller.signal);
          if (valid(node, row) && !controller.signal.aborted) append(translated);
        } catch (err) {
          if (!controller.signal.aborted) more.textContent = `${err.message} · ${t("重试本段", "Retry paragraph")}`;
        } finally {
          if (controller.signal.aborted) more.textContent = nextLabel();
          more.disabled = false;
          row.controller = null;
        }
      });
      function nextLabel() {
        return `${t("翻译下一段", "Translate next")} · ${index + 1}/${row.parts.length}`;
      }
      function append(translated) {
        remaining.remove();
        more.remove();
        const original = document.createElement("div");
        original.dataset.original = "";
        original.dir = "auto";
        original.style.opacity = ".8";
        original.hidden = !bilingual;
        original.textContent = row.parts[index];
        const value = document.createElement("div");
        value.style.marginBottom = "12px";
        value.textContent = translated;
        const reveal = action(t(`第 ${index + 1} 段 · 原文`, `Original · ${index + 1}`), () => { original.hidden = !original.hidden; });
        if (index) row.result += `\n\n${translated}`;
        index++;
        body.append(reveal, original, value);
        showSource();
        picker.value = row.used || row.route.provider;
        if (index < row.parts.length) {
          more.textContent = nextLabel();
          remaining.textContent = row.parts.slice(index).join("\n\n");
          body.append(more, remaining);
        } else { more.remove(); copy.disabled = false; row.complete = true; }
      }
      append(result);
    }
    paint(true);
  }

  function bodyText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("br").forEach(line => line.replaceWith("\n"));
    copy.querySelectorAll("img").forEach(image => image.replaceWith(image.alt));
    return copy.textContent.trim();
  }

  function translatePart(node, row, text, signal) {
    const type = row.manual ? "manual-translation" : "reading";
    const locked = node.closest("article")?.querySelector('[data-testid="User-Name"] :is([data-testid="icon-lock"], [aria-label*="Protected" i], [aria-label*="受保护"], [aria-label*="鎖定"], [aria-label*="鍵付き"])');
    const job = { ...row.route, type, author: row.author, temporary: row.temporary, retry: row.retry, cacheable: !locked };
    return translateText(text, protect(text, row.route.target), job, signal, () => {}, language(node, row.text),
      provider => { row.used = provider; });
  }

  function paragraphs(text) {
    const lines = [];
    let current = [];
    let fenced = false;
    for (const line of text.split("\n")) {
      if (!fenced && !line.trim()) {
        if (current.length) lines.push(current.join("\n"));
        current = [];
        continue;
      }
      current.push(line);
      if ((line.match(/```/g)?.length || 0) % 2) fenced = !fenced;
    }
    if (current.length) lines.push(current.join("\n"));
    return lines.length > 1 ? lines : null;
  }

  async function translate(node, row, manual = false) {
    const text = row.fullText || bodyText(node);
    row.author = authorOf(node);
    row.route = X2Translation.readingRoute(config, row.author, row.temporary);
    if (!row.route) return notify("请检查作者翻译源设置");
    if (!text || (!manual && (!row.route.enabled || sameLanguage(node, text, row.route.target)))) return;
    const protectedText = protect(text, row.route.target);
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
      row.text = text;
      row.parts = config.paragraphMode && (row.fullText || text.length >= 280) ? paragraphs(text) : null;
      row.complete = !row.parts;
      row.used = null;
      const result = await translatePart(node, row, row.parts?.[0] || text, signal);
      if (signal.aborted || !valid(node, row)) return;
      row.result = result;
      if (row.parts || result.trim() !== text) display(node, row, result);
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
    const entry = event.target.closest?.("#x2img-filter-menu [data-xink-author-prefs]");
    if (config && event.isTrusted && entry) return authorDialog(entry);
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
    if (row.visible && X2Translation.readingRoute(config, authorOf(node))?.enabled && !document.hidden && !row.panel && !row.controller && !row.result) {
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
    if (row && valid(node, row) && row.author === authorOf(node)) return;
    clear(node);
    if (!auto || !node.isConnected || !node.matches(selector) || !X2Translation.readingRoute(config, authorOf(node))?.enabled) return;
    rows.set(node, { author: authorOf(node), id: node.dataset.xinkReading, original: node.textContent, lang: node.lang });
    observer.observe(node);
  }
  const changes = new MutationObserver((records) => {
    if (!auto && !rows.size && !selection) return;
    let removed = false;
    for (const record of records) {
      if (record.removedNodes.length) removed = true;
      if (record.attributeName === "data-xink-author") record.target.querySelectorAll(selector).forEach(track);
      if (record.attributeName === "data-xink-post" || record.attributeName === "data-x2img-folded") {
        for (const node of record.target.querySelectorAll(bodies)) {
          const row = rows.get(node);
          if (row && !valid(node, row)) clear(node);
        }
      }
      const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      const source = target?.closest(bodies);
      if (source) track(source);
      if (!auto) continue;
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
    if (auto || rows.size || selection) {
      changes.observe(document.body, { subtree: true, childList: true, characterData: true,
        attributeFilter: ["data-xink-reading", "data-xink-post", "data-xink-author", "data-x2img-folded", "lang"] });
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
      if (row.fingerprint === undefined || !row.route) continue;
      const text = row.fullText || bodyText(node);
      if (protect(text, row.route.target).fingerprint !== row.fingerprint) {
        clear(node);
        track(node);
      }
    }
  }

  function configure(next) {
    if (JSON.stringify(config) === JSON.stringify(next)) return;
    const authorsOnly = config && JSON.stringify({ ...config, authors: next.authors }) === JSON.stringify(next);
    if (authorsOnly) {
      const old = config.authors;
      config = next;
      auto = config.enabled || Object.values(config.authors).some(rule => rule.mode === "always");
      for (const [node, row] of rows) {
        if (JSON.stringify(old[row.author]) !== JSON.stringify(next.authors[row.author])) clear(node);
      }
      syncObserver();
      if (auto) document.querySelectorAll(selector).forEach(track);
      return;
    }
    changes.disconnect();
    document.removeEventListener("selectionchange", showSelection);
    dismissSelection();
    for (const controller of pending.values()) controller.abort();
    pending.clear();
    for (const node of rows.keys()) clear(node);
    config = next;
    auto = config.enabled || Object.values(config.authors).some(rule => rule.mode === "always");
    document.documentElement.toggleAttribute("data-xink-manual", config.manual);
    if (config.selection) document.addEventListener("selectionchange", showSelection);
    syncObserver();
    if (auto) document.querySelectorAll(selector).forEach(track);
  }
  function existing(node, text) {
    const row = rows.get(node);
    return row?.complete && row.route.target === config.target && valid(node, row) && row.text === text ? row.result : null;
  }
  return { configure, refreshTerms, existing, language, sameLanguage };
}
