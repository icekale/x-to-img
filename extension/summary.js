// Runs in the isolated extension world or the userscript sandbox.
function initSummaries(options) {
  "use strict";
  const { cloudRequest, openSettings, weightedLength, notify, cache, fillReply } = options;
  const { summaryModes, replyTones, languages } = X2Translation;
  const active = new Map();
  let config;

  function readPost(button, signal, english = false) {
    return new Promise((resolve, reject) => {
      const requestId = crypto.randomUUID();
      const responseEvent = `x2img-post-text-${requestId}`;
      const timer = setTimeout(() => reject(new Error(english ? "Timed out. Open the post and try again." : "读取超时，请打开贴文详情再试")), 3000);
      const cancel = () => { clearTimeout(timer); reject(signal.reason); };
      signal.addEventListener("abort", cancel, { once: true });
      button.addEventListener(responseEvent, (event) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        try { resolve(JSON.parse(event.detail)); }
        catch { reject(new Error(english ? "Could not read the post." : "读取贴文失败")); }
      }, { once: true, signal });
      button.dispatchEvent(new CustomEvent("x2img-read-post", { detail: requestId }));
    });
  }

  function paint(button, busy, expanded) {
    button.setAttribute("aria-busy", String(busy));
    button.setAttribute("aria-expanded", String(expanded));
    const title = button.dataset.xinkThread ? `总结作者线程（${button.dataset.xinkThread.split(",").length} 条）` : "AI 总结 · 右键追问或拟回复";
    button.title = busy ? "取消总结" : expanded ? "收起总结" : title;
    button.setAttribute("aria-label", button.title);
  }

  function close(button) {
    const state = active.get(button);
    if (!state) return;
    state.controller.abort();
    state.assistant?.abort();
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
      const stale = threadSources?.some(({ node, text }) => !node.isConnected || node.textContent !== text || node.closest("[data-x2img-folded]"));
      if (stale || !button.isConnected || button.closest("[data-x2img-folded]") ||
          (source && (!source.isConnected || source.textContent !== original || !panel.isConnected))) {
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

  function setupAssistant(root, button, state) {
    const question = root.querySelector("textarea");
    const tone = root.querySelector("[name=tone]");
    const language = root.querySelector("[name=language]");
    const ask = root.querySelector("[data-ask]");
    const generate = root.querySelector("[data-generate]");
    const stop = root.querySelector("[data-stop]");
    const output = root.querySelector("[data-output]");
    const copy = root.querySelector("[data-copy]");
    const fill = root.querySelector("[data-fill]");
    const history = [];
    const transcript = root.querySelector("[data-history]");
    let draft = "";
    let answer = "";
    let currentTab = "";
    for (const [value, name] of Object.entries(replyTones)) tone.add(new Option(name, value));
    for (const [value, name] of Object.entries(languages)) language.add(new Option(name, value));
    const lang = state.source.lang.split("-")[0];
    language.value = Object.hasOwn(languages, lang) ? lang : config.target;
    function busy(value) {
      stop.hidden = !value;
      for (const el of [question, tone, language, ask, generate]) el.disabled = value;
      output.setAttribute("aria-busy", String(value));
    }
    function cancel() {
      state.assistant?.abort();
      state.assistant = null;
      busy(false);
    }
    function showResult() {
      const reply = currentTab === "reply";
      const result = reply ? draft : answer;
      output.hidden = copy.hidden = !currentTab || !result;
      fill.hidden = output.hidden || !reply;
      output.textContent = reply ? draft : answer ? `问：${history.at(-1)[0]}\n\n${answer}` : "";
      transcript.hidden = currentTab !== "question" || history.length < 2;
    }
    function tab(name) {
      cancel();
      currentTab = name;
      for (const tab of root.querySelectorAll("[data-tab]")) tab.setAttribute("aria-pressed", String(tab.dataset.tab === name));
      for (const pane of root.querySelectorAll("[data-pane]")) pane.hidden = pane.dataset.pane !== name;
      showResult();
      if (name === "question") question.focus({ preventScroll: true });
    }
    for (const control of root.querySelectorAll("[data-tab]")) {
      control.onclick = event => {
        if (event.isTrusted) tab(control.getAttribute("aria-pressed") === "true" ? "" : control.dataset.tab);
      };
    }
    stop.onclick = () => { cancel(); showResult(); };
    async function run(event) {
      if (!event.isTrusted || state.assistant || state.controller.signal.aborted) return;
      const reply = event.currentTarget === generate;
      const value = question.value.trim();
      if (!reply && !value) return question.focus();
      const job = { ...config, text: state.text, type: reply ? "reply" : "question" };
      if (reply) {
        job.tone = tone.value;
        job.target = language.value;
      } else {
        job.question = value;
        job.history = history.slice(-3);
      }
      state.assistant = new AbortController();
      const { signal } = state.assistant;
      busy(true);
      copy.hidden = fill.hidden = true;
      output.hidden = false;
      output.textContent = reply ? "正在拟回复…" : "正在回答…";
      let partial = "";
      try {
        const result = await cloudRequest(job, signal, delta => {
          if (signal.aborted) return;
          partial += delta;
          output.textContent = partial;
        });
        if (signal.aborted) return;
        if (reply) {
          draft = result;
          generate.textContent = "重新生成";
        } else {
          if (answer) {
            const turn = document.createElement("p");
            turn.textContent = `问：${history.at(-1)[0]}\n\n${answer}`;
            transcript.append(turn);
          }
          answer = result;
          history.push([value, result.slice(0, 2000)]);
          if (history.length > 3) history.shift();
          question.value = "";
        }
        showResult();
      } catch (error) {
        if (!signal.aborted) output.textContent = error.message || "生成失败，请重试";
      } finally {
        if (!signal.aborted) {
          state.assistant = null;
          busy(false);
        }
      }
    }
    ask.onclick = generate.onclick = run;
    question.onkeydown = event => {
      if (event.key !== "Enter" || event.isComposing || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      run(event);
    };
    copy.onclick = async event => {
      if (!event.isTrusted) return;
      try { await navigator.clipboard.writeText(currentTab === "reply" ? draft : answer); notify("已复制"); }
      catch { notify("复制失败，请手动选择文字复制"); }
    };
    fill.onclick = async event => {
      if (!event.isTrusted || !draft || currentTab !== "reply" || fill.hidden || state.controller.signal.aborted) return;
      fill.disabled = true;
      try { await fillReply(button, draft, state.controller.signal); }
      catch (error) { if (!state.controller.signal.aborted) notify(error.message); }
      finally { fill.disabled = false; }
    };
    return tab;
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
        [hidden]{display:none!important}
        nav,section{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px}
        nav{margin:0 0 10px}section:not(:has(> :not([hidden]))){display:none}
        :is(nav,section) button,select,textarea{box-sizing:border-box;color:inherit;background:transparent;border:1px solid #8395a666;
          font:600 14px/1.4 TwitterChirp,system-ui,sans-serif;border-radius:20px;padding:6px 12px;max-width:100%;opacity:1}
        select{cursor:pointer;padding:6px 8px}option{color:CanvasText;background:Canvas}
        textarea{resize:vertical;width:100%;font-size:16px;font-weight:400;border-radius:12px;padding:10px}
        button[aria-pressed=true],button.primary{color:white;background:#0677c2;border-color:transparent}
        button:disabled{cursor:wait;opacity:.6}
        [data-output]{margin-top:12px;border-top:1px solid #8395a644;padding-top:10px}
        details{max-height:40vh;overflow:auto;overscroll-behavior:contain;margin:10px 0}
        summary{cursor:pointer;font-size:14px;font-weight:600}
        details p{user-select:text;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 0;border-bottom:1px solid #8395a644}
      </style>
      <header><strong>AI 阅读</strong><span></span></header>
      <nav aria-label="总结模式"></nav><div dir="auto" role="status" hidden></div>
      <section><button data-tab="question">追问</button><button data-tab="reply">拟回复</button></section>
      <details data-history hidden><summary>先前的问答</summary></details>
      <section data-pane="question" hidden><textarea rows="2" maxlength="500" aria-label="追问内容" placeholder="关于原帖，你想了解什么？Ctrl / ⌘ + Enter 发送"></textarea>
        <button class="primary" data-ask>发送追问</button></section>
      <section data-pane="reply" hidden><select name="tone" aria-label="回复语气"></select>
        <select name="language" aria-label="回复语言"></select><button class="primary" data-generate>生成回复</button></section>
      <div data-output dir="auto" role="status" hidden></div>
      <section><button data-stop hidden>停止生成</button><button data-copy hidden>复制</button>
        <button data-fill class="primary" hidden>填入回复框</button></section>`;
    panel.addEventListener("click", (event) => event.stopPropagation());
    panel.addEventListener("keydown", event => event.stopPropagation());
    if (state.thread) root.querySelector("strong").textContent = `线程总结 · ${state.thread.length} 条`;
    else if (!state.direct) root.querySelector("strong").textContent = "AI 总结";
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
    const retry = action("重新生成", "M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.74 3.03L21 9m0-6v6h-6m6 3a9 9 0 0 1-9 9 9 9 0 0 1-6.74-3.03L3 15m6 0H3v6", () => runSummary(button, state, state.mode, true));
    const collapse = action("收起总结", "m18 15-6-6-6 6", () => close(button));
    const cancel = action("取消总结", "M6 6l12 12M18 6 6 18", () => close(button));
    copy.hidden = retry.hidden = cancel.hidden = true;
    const nav = root.querySelector("nav");
    for (const [mode, label] of Object.entries(summaryModes)) {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.textContent = label;
      choice.dataset.mode = mode;
      choice.onclick = event => {
        if (event.isTrusted && state.mode !== mode) runSummary(button, state, mode);
      };
      nav.append(choice);
    }
    function display(text, busy, error = false) {
      summaryText = text;
      body.hidden = false;
      for (const choice of nav.children) {
        choice.disabled = busy;
        choice.setAttribute("aria-pressed", String(choice.dataset.mode === state.mode));
      }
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
    if (state.thread) root.querySelector("[data-tab=reply]").hidden = true;
    state.tab = setupAssistant(root, button, state);
    return display;
  }

  function postText(posts) {
    return posts.map((post, index) => (posts.length > 1 ? `[${index + 1}] ` : "") + post.text.trim()).join("\n\n");
  }

  async function getSummary(posts, signal, retry = false, begin, progress, mode = config?.mode) {
    if (!config?.enabled || !config.endpoint) throw new Error("请先在 AI 助手中启用并配置贴文总结");
    const thread = posts.length > 1;
    const text = postText(posts);
    const short = weightedLength(text) <= config.threshold;
    const key = JSON.stringify([thread, text, config.endpoint, config.model, config.target, short, mode, config.revision]);
    if (!retry) {
      const cached = cache.get(key);
      if (cached) return cached;
      for (const state of active.values()) {
        if (state.key === key && state.result) return state.result;
      }
    }
    if (short && !window.confirm(thread ? "这组贴文较短，仍要总结吗？" : "这条贴文较短，仍要总结吗？")) return null;
    begin?.(key);
    const job = { ...config, type: "summary", text, short, thread, mode };
    return cache.run(key, signal, (shared, report) => {
      let partial = "";
      return cloudRequest(job, shared, delta => {
        partial += delta;
        report(partial);
      });
    }, retry, progress);
  }

  async function runSummary(button, state, mode, retry = false) {
    const { signal } = state.controller;
    if (signal.aborted || state.busy) return;
    state.busy = true;
    try {
      const result = await getSummary(state.posts, signal, retry, key => {
        state.key = key;
        state.result = "";
        state.mode = mode;
        state.display("正在总结…", true);
      }, progress => state.display(progress, true), mode);
      if (signal.aborted) return;
      if (!result) {
        if (!state.mode && !state.direct) close(button);
        return;
      }
      if (state.mode !== mode) state.key = null;
      state.mode = mode;
      state.result = result;
      state.display(result, false);
    } catch (error) {
      if (!signal.aborted) state.display(error.message || "总结失败，请重试", false, true);
    } finally {
      state.busy = false;
    }
  }

  async function summarize(button, direct = false) {
    if (!config?.enabled) return;
    if (!config.endpoint) return openSettings();
    const previous = active.get(button);
    if (previous) return direct ? previous.tab?.("question") : close(button);
    const article = button.closest('article[data-testid="tweet"]');
    if (!article) return;
    const state = { direct, controller: new AbortController() };
    const { signal } = state.controller;
    if (!active.size) {
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-x2img-folded"] });
      for (const element of [document.documentElement, document.body]) {
        themeObserver.observe(element, { attributeFilter: ["class", "style"] });
      }
    }
    active.set(button, state);
    paint(button, true, false);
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
      state.posts = posts;
      state.text = postText(posts);
      state.display = showPanel(button, state, source);
      if (direct) {
        paint(button, false, true);
        state.tab("question");
      } else await runSummary(button, state, config.mode);
    } catch (err) {
      if (signal.aborted) return;
      close(button);
      notify(err.message || "读取失败，请重试");
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button[data-x2img-summary], button[data-xink-thread]");
    if (!button || !event.isTrusted) return;
    event.preventDefault();
    event.stopPropagation();
    summarize(button);
  }, true);

  document.addEventListener("contextmenu", event => {
    const button = event.target.closest?.("button[data-x2img-summary]");
    if (!button || !event.isTrusted || !config?.enabled) return;
    event.preventDefault();
    event.stopPropagation();
    summarize(button, true);
  }, true);

  function configure(next) {
    if (JSON.stringify(next) === JSON.stringify(config)) return;
    for (const button of active.keys()) close(button);
    config = next;
    document.documentElement.toggleAttribute("data-x2img-summaries", config.enabled);
  }
  function existing(button, text) {
    const state = active.get(button);
    return state && !state.thread && state.text === text ? state.result || "" : "";
  }
  return { configure, readPost, getSummary, existing };
}
