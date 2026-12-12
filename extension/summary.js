// Runs in the isolated extension world or the userscript sandbox.
function initSummaries(options) {
  "use strict";
  const { cloudRequest, openSettings, weightedLength, notify, cache } = options;
  const active = new Map();
  let config;

  function readPost(button, signal) {
    return new Promise((resolve, reject) => {
      const requestId = crypto.randomUUID();
      const responseEvent = `x2img-post-text-${requestId}`;
      const timer = setTimeout(() => reject(new Error("读取超时，请打开贴文详情再试")), 3000);
      const cancel = () => { clearTimeout(timer); reject(signal.reason); };
      signal.addEventListener("abort", cancel, { once: true });
      button.addEventListener(responseEvent, (event) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        try { resolve(JSON.parse(event.detail)); }
        catch { reject(new Error("读取贴文失败")); }
      }, { once: true, signal });
      button.dispatchEvent(new CustomEvent("x2img-read-post", { detail: requestId }));
    });
  }

  function paint(button, busy, expanded) {
    button.setAttribute("aria-busy", String(busy));
    button.setAttribute("aria-expanded", String(expanded));
    const title = button.dataset.xinkThread ? `总结作者线程（${button.dataset.xinkThread.split(",").length} 条）` : "AI 总结";
    button.title = busy ? "取消总结" : expanded ? "收起总结" : title;
    button.setAttribute("aria-label", button.title);
  }

  function close(button) {
    const state = active.get(button);
    if (!state) return;
    state.controller.abort();
    state.panel?.remove();
    active.delete(button);
    paint(button, false, false);
    if (!active.size) {
      observer.disconnect();
      themeObserver.disconnect();
    }
  }

  // X recycles timeline rows, including the action bar, while scrolling.
  const observer = new MutationObserver(() => {
    for (const [button, { source, original, panel, threadSources }] of active) {
      const stale = threadSources?.some(({ node, text }) => !node.isConnected || node.textContent !== text);
      if (stale || !button.isConnected || (source && (!source.isConnected || source.textContent !== original || !panel.isConnected))) {
        close(button);
      }
    }
  });

  const themeObserver = new MutationObserver(() => {
    for (const { source, panel } of active.values()) {
      if (source) panel.style.color = getComputedStyle(source).color;
    }
  });

  function renderSummary(body, text) {
    const content = document.createDocumentFragment();
    let list;
    for (const raw of text.split(/\r\n?|\n/)) {
      const line = raw.trim();
      if (!line) continue;
      const marker = line.match(/^(?:[•●]\s*|[-*]\s+)/);
      if (marker) {
        if (!list) {
          list = document.createElement("ul");
          content.append(list);
        }
        const item = document.createElement("li");
        item.textContent = line.slice(marker[0].length);
        list.append(item);
      } else {
        list = null;
        const paragraph = document.createElement("p");
        paragraph.textContent = line;
        content.append(paragraph);
      }
    }
    body.replaceChildren(content);
  }

  function showPanel(button, state, source) {
    const panel = document.createElement("div");
    panel.dataset.x2imgResult = "1";
    panel.style.color = getComputedStyle(source).color;
    const root = panel.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{display:block;box-sizing:border-box;min-width:0;cursor:auto;margin:10px 0 4px;padding:8px clamp(12px,3%,16px) 16px;
          border-radius:12px;background:rgba(29,155,240,.075);font:16px/1.625 TwitterChirp,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}
        header{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin-bottom:8px;line-height:1.5}
        strong{font-weight:700;text-wrap:balance}
        header span{display:flex;gap:4px;margin-inline:auto -8px}
        button{cursor:pointer;color:inherit;background:transparent;border:0;border-radius:50%;padding:8px;opacity:.8}
        button:hover,button:focus-visible{color:#1d9bf0;background:rgba(29,155,240,.13);opacity:1}
        svg{display:block;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        div{display:grid;gap:12px;white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:pretty;user-select:text;cursor:text}
        p,ul{margin:0}
        p:first-child:not(:only-child){font-weight:500}
        ul{padding-inline-start:1.25em}
        li+li{margin-top:8px}
        li::marker{color:#1d9bf0}
      </style>
      <header><strong>AI 总结</strong><span></span></header><div dir="auto" role="status"></div>`;
    panel.addEventListener("click", (event) => event.stopPropagation());
    if (state.thread) root.querySelector("strong").textContent = `线程总结 · ${state.thread.length} 条`;
    const body = root.querySelector("div");
    let summaryText = "";
    // Lucide copy, refresh-cw, chevron-up and x.
    function action(label, path, run) {
      const control = document.createElement("button");
      control.type = "button";
      control.title = label;
      control.setAttribute("aria-label", label);
      control.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
      control.onclick = (event) => { if (event.isTrusted) run(); };
      root.querySelector("header span").append(control);
      return control;
    }
    const copy = action("复制总结", "M11 8h9q2 0 2 2v10q0 2-2 2h-9q-2 0-2-2V10q0-2 2-2ZM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1", async () => {
      try { await navigator.clipboard.writeText(summaryText); notify("已复制总结"); }
      catch { notify("复制失败，请手动选择摘要复制"); }
    });
    const retry = action("重新生成", "M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.74 3.03L21 9m0-6v6h-6m6 3a9 9 0 0 1-9 9 9 9 0 0 1-6.74-3.03L3 15m6 0H3v6", () => summarize(button, true));
    const collapse = action("收起总结", "m18 15-6-6-6 6", () => close(button));
    const cancel = action("取消总结", "M6 6l12 12M18 6 6 18", () => close(button));
    function display(text, busy, error = false) {
      summaryText = text;
      if (error) body.textContent = text;
      else renderSummary(body, text);
      body.setAttribute("aria-busy", String(busy));
      copy.hidden = busy || error;
      retry.hidden = collapse.hidden = busy;
      cancel.hidden = !busy;
      paint(button, busy, true);
    }
    if (source.dataset.x2imgSource === "article") source.before(panel);
    else source.after(panel);
    Object.assign(state, { panel, source, original: source.textContent });
    return display;
  }

  async function getSummary(posts, signal, retry = false, begin, progress) {
    if (!config?.enabled || !config.endpoint) throw new Error("请先在 AI 助手中启用并配置贴文总结");
    const thread = posts.length > 1;
    const text = posts.map((post, index) => (thread ? `[${index + 1}] ` : "") + post.text.trim()).join("\n\n");
    const short = weightedLength(text) <= config.threshold;
    const key = JSON.stringify([thread, text, config.endpoint, config.model, config.target, short, config.revision]);
    if (!retry) {
      const cached = cache.get(key);
      if (cached) return cached;
      for (const state of active.values()) {
        if (state.key === key && state.result) return state.result;
      }
    }
    if (short && !window.confirm(thread ? "这组贴文较短，仍要总结吗？" : "这条贴文较短，仍要总结吗？")) return null;
    begin?.(key);
    const job = { ...config, type: "summary", text, short, thread };
    return cache.run(key, signal, (shared, report) => {
      let partial = "";
      return cloudRequest(job, shared, delta => {
        partial += delta;
        report(partial);
      });
    }, retry, progress);
  }

  async function summarize(button, retry = false) {
    if (!config?.enabled) return;
    if (!config.endpoint) return openSettings();
    const previous = active.get(button);
    if (previous && !retry) return close(button);
    if (previous && button.getAttribute("aria-busy") === "true") return;
    const article = button.closest('article[data-testid="tweet"]');
    if (!article) return;
    const state = { ...previous, controller: new AbortController() };
    const { signal } = state.controller;
    if (!active.size) {
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
      for (const element of [document.documentElement, document.body]) {
        themeObserver.observe(element, { attributeFilter: ["class", "style"] });
      }
    }
    active.set(button, state);
    paint(button, true, Boolean(previous));
    let display;
    try {
      const ids = button.dataset.xinkThread?.split(",");
      state.thread = ids;
      const controls = ids ? ids.map((id) => {
        if (!/^\d+$/.test(id)) throw new Error("线程已更新，请重试");
        const row = document.querySelector(`article[data-xink-post="${id}"]:not([data-x2img-folded])`);
        const control = row?.querySelector("[data-x2img-summary]");
        if (row?.dataset.xinkAuthor !== article.dataset.xinkAuthor || control?.dataset.tweetId !== id) throw new Error("线程已更新，请重试");
        return control;
      }) : [button];
      const posts = await Promise.all(controls.map((control) => readPost(control, signal)));
      signal.throwIfAborted();
      const source = article.querySelector("[data-x2img-source]");
      if (posts.some((post) => post.truncated)) throw new Error("正文仍有折叠，请打开贴文详情再总结");
      if (posts.some((post) => !post.text?.trim()) || !source || !article.contains(button)) throw new Error("未读到贴文正文，请重试");
      if (ids) {
        state.threadSources = controls.map((control) => {
          const node = control.closest('article')?.querySelector('[data-x2img-source]');
          if (!node || !node.isConnected) throw new Error("线程已更新，请重试");
          return { node, text: node.textContent };
        });
      }
      const result = await getSummary(posts, signal, retry, key => {
        previous?.panel.remove();
        state.key = key;
        state.result = "";
        display = showPanel(button, state, source);
        display("正在总结…", true);
      }, progress => display(progress, true));
      signal.throwIfAborted();
      if (!result) {
        if (previous) paint(button, false, true);
        else close(button);
        return;
      }
      state.result = result;
      if (!display) display = showPanel(button, state, source);
      display(result, false);
    } catch (err) {
      if (signal.aborted) return;
      if (display) display(err.message || "总结失败，请重试", false, true);
      else {
        close(button);
        notify(err.message || "读取失败，请重试");
      }
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button[data-x2img-summary], button[data-xink-thread]");
    if (!button || !event.isTrusted) return;
    event.preventDefault();
    event.stopPropagation();
    summarize(button);
  }, true);

  function configure(next) {
    if (JSON.stringify(next) === JSON.stringify(config)) return;
    for (const button of active.keys()) close(button);
    config = next;
    document.documentElement.toggleAttribute("data-x2img-summaries", config.enabled);
  }
  return { configure, readPost, getSummary };
}
