// Runs in the isolated extension world or the userscript sandbox.
function initSummaries(options) {
  "use strict";
  const { cloudRequest, openSettings, weightedLength, notify, cache, fillReply, postLanguage, ui, englishLanguages } = options;
  const { summaryModes, replyTones, languages } = X2Translation;
  const active = new Map();
  let config;

  // A provider can send many tokens in a single frame. Keep the latest text
  // and let the synchronous final result supersede any pending preview.
  function streamPreview(render) {
    let frame = 0;
    let latest;
    return {
      update(text) {
        latest = text;
        if (!frame) frame = requestAnimationFrame(() => {
          frame = 0;
          render(latest);
        });
      },
      stop() { cancelAnimationFrame(frame); },
    };
  }

  function readPost(button, signal, english = ui(false, true)) {
    return new Promise((resolve, reject) => {
      signal.throwIfAborted();
      const requestId = crypto.randomUUID();
      const responseEvent = `x2img-post-text-${requestId}`;
      const id = button.dataset.tweetId;
      function cleanup() {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        button.removeEventListener(responseEvent, receive);
      }
      function cancel() {
        cleanup();
        reject(signal.reason);
      }
      function receive(event) {
        cleanup();
        try {
          const post = JSON.parse(event.detail);
          if (!button.isConnected || post.id !== id || button.dataset.tweetId !== id ||
              button.closest("article")?.dataset.xinkPost !== id || button.closest("[data-x2img-folded]") ||
              typeof post.text !== "string" || typeof post.truncated !== "boolean" ||
              ["author", "handle", "date"].some(key => post[key] != null && typeof post[key] !== "string")) throw new Error();
          resolve(post);
        } catch { reject(new Error(english ? "Could not read the post." : "读取贴文失败")); }
      }
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error(english ? "Timed out. Open the post and try again." : "读取超时，请打开贴文详情再试"));
      }, 3000);
      signal.addEventListener("abort", cancel, { once: true });
      button.addEventListener(responseEvent, receive);
      button.dispatchEvent(new CustomEvent("x2img-read-post", { detail: requestId }));
    });
  }

  function paint(button, busy, expanded) {
    button.setAttribute("aria-busy", String(busy));
    button.setAttribute("aria-expanded", String(expanded));
    if (button.hasAttribute("data-xink-reply")) {
      button.title = busy ? ui("取消 AI 回复", "Cancel AI reply") :
        expanded ? ui("收起 AI 回复", "Hide AI reply") : ui("AI 回复", "Draft AI reply");
    } else {
      const count = button.dataset.xinkThread?.split(",").length;
      const title = count ? ui(`总结作者线程（${count} 条）`, `Summarize thread (${count} posts)`) :
        ui("AI 总结 · 右键追问或拟回复", "Summarize · Right-click to ask or draft a reply");
      button.title = busy ? ui("取消总结", "Cancel summary") : expanded ? ui("收起总结", "Hide summary") : title;
    }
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
    if (state.replyButton) paint(state.replyButton, false, false);
    syncObserver();
  }

  // Watch the active posts and the direct child lists along their paths.
  // Removing an entire timeline cell never mutates the article inside it.
  const watched = new Set();
  const observer = new MutationObserver(records => {
    let rebind = false;
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (watched.has(node)) rebind = true;
      }
    }
    for (const [button, { source, original, panel, threadSources }] of active) {
      const stale = threadSources?.some(({ node, text }) => !node.isConnected || node.textContent !== text || node.closest("[data-x2img-folded]"));
      if (stale || !button.isConnected || button.closest("[data-x2img-folded]") ||
          (source && (!source.isConnected || source.textContent !== original || !panel.isConnected))) {
        close(button);
      }
    }
    // A feed can also move to a different container in the same update.
    if (rebind && active.size) syncObserver();
  });

  function syncObserver() {
    observer.disconnect();
    watched.clear();
    const roots = new Set();
    for (const [button, state] of active) {
      const article = button.closest('article[data-testid="tweet"]');
      if (article) roots.add(article);
      for (const source of state.threadSources || []) {
        const row = source.node.closest('article[data-testid="tweet"]');
        if (row) roots.add(row);
      }
    }
    for (const root of roots) {
      watched.add(root);
      observer.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: ["data-x2img-folded"],
      });
      for (let parent = root.parentNode; parent && !watched.has(parent); parent = parent.parentNode) {
        watched.add(parent);
        observer.observe(parent, { childList: true });
      }
    }
  }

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
    const tones = ui(replyTones, { friendly: "Friendly", professional: "Professional", curious: "Curious", witty: "Witty", critical: "Critical" });
    for (const [value, name] of Object.entries(tones)) tone.add(new Option(name, value));
    for (const [value, name] of Object.entries(ui(languages, englishLanguages))) language.add(new Option(name, value));
    language.value = postLanguage(state.source) || config.target;
    function busy(value) {
      stop.hidden = !value;
      for (const el of [question, tone, language, ask, generate]) el.disabled = value;
      output.setAttribute("aria-busy", String(value));
      if (state.replyButton) paint(state.replyButton, state.tab === "reply" && value, state.tab === "reply");
    }
    function cancel() {
      state.assistant?.abort();
      state.assistant = null;
      busy(false);
    }
    function showResult() {
      const reply = state.tab === "reply";
      const result = reply ? draft : answer;
      output.hidden = copy.hidden = !state.tab || !result;
      fill.hidden = output.hidden || !reply;
      output.textContent = reply ? draft : answer ? `${ui("问：", "Q: ")}${history.at(-1)[0]}\n\n${answer}` : "";
      transcript.hidden = state.tab !== "question" || history.length < 2;
    }
    function tab(name, startReply = false) {
      state.tab = name;
      cancel();
      for (const tab of root.querySelectorAll("[data-tab]")) tab.setAttribute("aria-pressed", String(tab.dataset.tab === name));
      for (const pane of root.querySelectorAll("[data-pane]")) pane.hidden = pane.dataset.pane !== name;
      showResult();
      if (name === "question") question.focus({ preventScroll: true });
      if (startReply && !draft) run("reply");
    }
    for (const control of root.querySelectorAll("[data-tab]")) {
      control.onclick = event => {
        if (event.isTrusted) tab(control.getAttribute("aria-pressed") === "true" ? "" : control.dataset.tab);
      };
    }
    stop.onclick = () => { cancel(); showResult(); };
    async function run(type) {
      if (state.tab !== type || state.assistant || state.controller.signal.aborted) return;
      const reply = type === "reply";
      const value = question.value.trim();
      if (!reply && !value) return question.focus();
      const job = { ...config, text: state.text, type };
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
      output.textContent = reply ? ui("正在拟回复…", "Drafting…") : ui("正在回答…", "Answering…");
      let partial = "";
      const preview = streamPreview(text => {
        if (!signal.aborted) output.textContent = text;
      });
      try {
        const result = await cloudRequest(job, signal, delta => {
          if (signal.aborted) return;
          partial += delta;
          preview.update(partial);
        });
        if (signal.aborted) return;
        if (reply) {
          draft = result;
          generate.textContent = ui("重新生成", "Regenerate");
          generate.classList.remove("primary");
        } else {
          if (answer) {
            const turn = document.createElement("p");
            turn.textContent = `${ui("问：", "Q: ")}${history.at(-1)[0]}\n\n${answer}`;
            transcript.append(turn);
          }
          answer = result;
          history.push([value, result.slice(0, 2000)]);
          if (history.length > 3) history.shift();
          question.value = "";
        }
        showResult();
      } catch (error) {
        if (!signal.aborted) output.textContent = error.message || ui("生成失败，请重试", "Could not generate. Try again.");
      } finally {
        preview.stop();
        if (!signal.aborted) {
          state.assistant = null;
          busy(false);
        }
      }
    }
    ask.onclick = event => { if (event.isTrusted) run("question"); };
    generate.onclick = event => { if (event.isTrusted) run("reply"); };
    question.onkeydown = event => {
      if (!event.isTrusted || event.key !== "Enter" || event.isComposing || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      run("question");
    };
    copy.onclick = async event => {
      if (!event.isTrusted) return;
      try { await navigator.clipboard.writeText(state.tab === "reply" ? draft : answer); notify(ui("已复制", "Copied")); }
      catch { notify(ui("复制失败，请手动选择文字复制", "Select the text to copy it manually")); }
    };
    fill.onclick = async event => {
      if (!event.isTrusted || !draft || state.tab !== "reply" || fill.hidden || state.controller.signal.aborted) return;
      fill.disabled = true;
      try { await fillReply(button, state.posts[0], draft, state.controller.signal); }
      catch (error) { if (!state.controller.signal.aborted) notify(error.message); }
      finally { fill.disabled = false; }
    };
    return tab;
  }

  function showPanel(button, state, source) {
    const panel = document.createElement("div");
    panel.dataset.x2imgResult = "1";
    panel.lang = ui("zh-CN", "en");
    panel.style.color = getComputedStyle(source).color;
    const root = panel.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{display:block;box-sizing:border-box;min-width:0;cursor:auto;margin:10px 0 4px;padding:8px clamp(12px,3%,16px) 16px;
          border-radius:12px;background:rgba(29,155,240,.075);font:16px/1.625 TwitterChirp,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}
        header{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;margin-bottom:8px;line-height:1.5}
        strong{font-weight:700}
        header span{display:flex;gap:4px;margin-inline:auto -8px}
        button{cursor:pointer;color:inherit;background:transparent;border:0;border-radius:50%;padding:10px}
        button:enabled:hover{color:var(--xink-link);background:rgba(29,155,240,.13)}
        :focus-visible{outline:2px solid var(--xink-link);outline-offset:2px}
        svg{display:block;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        div{display:grid;gap:12px;white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:pretty;user-select:text;cursor:text}
        p,ul{margin:0}
        p:first-child:not(:only-child){font-weight:500}
        ul{padding-inline-start:1.25em}
        li+li{margin-top:8px}
        li::marker{color:var(--xink-link)}
        [hidden]{display:none!important}
        nav,section{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px}
        nav{margin:0 0 10px}section:not(:has(> :not([hidden]))){display:none}
        :is(nav,section) button,select,textarea{box-sizing:border-box;color:inherit;background:transparent;border:1px solid #8395a688;
          font:600 14px/1.4 TwitterChirp,system-ui,sans-serif;border-radius:24px;padding:6px 12px;max-width:100%;min-height:38px}
        select{cursor:pointer;padding:6px 8px;border-radius:10px}option{color:CanvasText;background:Canvas}
        [data-pane=reply] select{min-width:0;field-sizing:content}
        @media(max-width:480px){
          [data-pane=reply] select{flex:auto;padding-inline:4px}
          [data-pane=reply] button{flex:auto;padding-inline:6px}
        }
        textarea{resize:vertical;width:100%;font-size:16px;font-weight:400;border-radius:12px;padding:10px}
        button[aria-pressed=true]{background:#1d9bf014;color:var(--xink-link);border-color:var(--xink-link)}
        button.primary,button.primary:enabled:hover{color:var(--xink-paper);background:var(--xink-ink);border-color:transparent}
        button.primary:enabled:hover{opacity:.86}
        button:disabled{cursor:wait;opacity:.6}
        @media(pointer:coarse){button,select{min-width:44px;min-height:44px!important}header button{padding:14px}}
        [data-output]{margin-top:12px;border-top:1px solid #8395a644;padding-top:10px}
        details{max-height:40vh;overflow:auto;overscroll-behavior:contain;margin:10px 0}
        summary{cursor:pointer;font-size:14px;font-weight:600}
        details p{user-select:text;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 0;border-bottom:1px solid #8395a644}
      </style>
      <header><strong>${ui("AI 阅读", "AI assistant")}</strong><span></span></header>
      <nav aria-label="${ui("总结模式", "Summary mode")}"></nav><div dir="auto" role="status" hidden></div>
      <section data-tabs><button data-tab="question">${ui("追问", "Ask")}</button><button data-tab="reply">${ui("拟回复", "Draft reply")}</button></section>
      <details data-history hidden><summary>${ui("先前的问答", "Earlier questions")}</summary></details>
      <section data-pane="question" hidden><textarea rows="2" maxlength="500" aria-label="${ui("追问内容", "Question")}" placeholder="${ui("关于原帖，你想了解什么？Ctrl / ⌘ + Enter 发送", "Ask about this post. Ctrl / ⌘ + Enter to send.")}"></textarea>
        <button class="primary" data-ask>${ui("发送追问", "Send question")}</button></section>
      <section data-pane="reply" tabindex="-1" aria-label="${ui("AI 回复", "AI reply")}" hidden><select name="tone" aria-label="${ui("回复语气", "Tone")}"></select>
        <select name="language" aria-label="${ui("回复语言", "Reply language")}"></select><button class="primary" data-generate>${ui("生成回复", "Generate reply")}</button></section>
      <div data-output dir="auto" role="status" hidden></div>
      <section><button data-stop hidden>${ui("停止生成", "Stop")}</button><button data-copy hidden>${ui("复制", "Copy")}</button>
        <button data-fill class="primary" hidden>${ui("填入回复框", "Insert in reply")}</button></section>`;
    function dismiss() {
      close(button);
      state.trigger.focus({ preventScroll: true });
    }
    panel.addEventListener("click", (event) => event.stopPropagation());
    panel.addEventListener("keydown", event => {
      event.stopPropagation();
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        dismiss();
      }
    });
    const heading = root.querySelector("strong");
    if (state.thread) heading.textContent = ui(`线程总结 · ${state.thread.length} 条`, `Thread · ${state.thread.length} posts`);
    else if (state.entry === "summary") heading.textContent = ui("AI 总结", "AI summary");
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
    const copy = action(ui("复制总结", "Copy summary"), "M11 8h9q2 0 2 2v10q0 2-2 2h-9q-2 0-2-2V10q0-2 2-2ZM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1", async () => {
      try { await navigator.clipboard.writeText(summaryText); notify(ui("已复制总结", "Summary copied")); }
      catch { notify(ui("复制失败，请手动选择摘要复制", "Select the summary to copy it manually")); }
    });
    const retry = action(ui("重新生成", "Regenerate"), "M3 12a9 9 0 0 1 9-9 9 9 0 0 1 6.74 3.03L21 9m0-6v6h-6m6 3a9 9 0 0 1-9 9 9 9 0 0 1-6.74-3.03L3 15m6 0H3v6", () => runSummary(button, state, state.mode, true));
    const collapse = action(ui("收起总结", "Hide summary"), "m18 15-6-6-6 6", dismiss);
    const cancel = action(ui("取消总结", "Cancel summary"), "M6 6l12 12M18 6 6 18", dismiss);
    copy.hidden = retry.hidden = cancel.hidden = true;
    const nav = root.querySelector("nav");
    const modes = ui(summaryModes, { sentence: "One sentence", points: "Key points", detailed: "Detailed" });
    for (const [mode, label] of Object.entries(modes)) {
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
    Object.assign(state, { panel, source, original: source.textContent, body, display });
    if (state.thread) root.querySelector("[data-tab=reply]").hidden = true;
    const tab = setupAssistant(root, button, state);
    const tabs = root.querySelector("[data-tabs]");
    const replyPane = root.querySelector("[data-pane=reply]");
    // The shortcut starts with just the draft controls. Opening the star later
    // reveals the other actions in this same panel, keeping the draft in memory.
    function replyOnly(value) {
      nav.hidden = tabs.hidden = value;
      heading.textContent = value ? ui("AI 回复", "AI reply") : ui("AI 阅读", "AI assistant");
      collapse.title = value ? ui("收起 AI 回复", "Hide AI reply") : ui("收起总结", "Hide summary");
      collapse.setAttribute("aria-label", collapse.title);
    }
    return function activate(entry, initial = false) {
      if (entry === "reply") {
        if (state.tab === "reply") return nav.hidden ? close(button) : tab("");
        if (initial) replyOnly(true);
        tab("reply", true);
        replyPane.focus({ preventScroll: true });
        (nav.hidden ? panel : replyPane).scrollIntoView({ block: "nearest" });
        return;
      }
      if (!initial && entry === "summary" && !nav.hidden) return close(button);
      if (nav.hidden) replyOnly(false);
      if (!state.busy) paint(button, false, true);
      if (entry === "question") tab("question");
      else runSummary(button, state, config.mode);
    };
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
    if (short && !window.confirm(thread ? ui("这组贴文较短，仍要总结吗？", "Summarize this short thread?") : ui("这条贴文较短，仍要总结吗？", "Summarize this short post?"))) return null;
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
    const preview = streamPreview(text => {
      if (!signal.aborted) state.body.textContent = text;
    });
    try {
      const result = await getSummary(state.posts, signal, retry, key => {
        state.key = key;
        state.result = "";
        state.mode = mode;
        state.display(ui("正在总结…", "Summarizing…"), true);
      }, preview.update, mode);
      if (signal.aborted) return;
      if (!result) {
        if (!state.mode && state.entry === "summary") close(button);
        return;
      }
      if (state.mode !== mode) state.key = null;
      state.mode = mode;
      state.result = result;
      state.display(result, false);
    } catch (error) {
      if (!signal.aborted) state.display(error.message || "总结失败，请重试", false, true);
    } finally {
      preview.stop();
      state.busy = false;
    }
  }

  async function openAssistant(trigger, entry) {
    const tools = trigger.closest("[data-x2img-tools]");
    if (!config?.enabled || !tools) return;
    const article = tools.closest('article[data-testid="tweet"]');
    if (!article || article.hasAttribute("data-x2img-folded") || article.dataset.xinkPost !== trigger.dataset.tweetId) return;
    // The star owns the full-text bridge and keys the shared single-post panel.
    const button = entry === "reply" ? tools.querySelector("button[data-x2img-summary]") : trigger;
    if (!button || button.dataset.tweetId !== trigger.dataset.tweetId) return;
    if (!config.endpoint) return openSettings();
    const replyButton = button.dataset.xinkThread ? null : tools.querySelector("button[data-xink-reply]");
    const previous = active.get(button);
    if (previous) {
      previous.replyButton = replyButton;
      if (previous.activate) {
        previous.trigger = trigger;
        return previous.activate(entry);
      }
      // Reading a collapsed post can take a moment. Reuse the pending read
      // when switching actions, or cancel it on a second click.
      if (previous.entry === entry) return close(button);
      paint(previous.trigger, false, false);
      previous.trigger = trigger;
      previous.entry = entry;
      paint(trigger, true, false);
      return;
    }
    const state = { entry, replyButton, trigger, controller: new AbortController() };
    const { signal } = state.controller;
    active.set(button, state);
    syncObserver();
    paint(trigger, true, false);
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
      if (posts.some((post) => post.truncated)) throw new Error(ui("正文仍有折叠，请打开贴文详情再试", "Open the full post and try again."));
      if (posts.some((post) => !post.text?.trim()) || !source || !article.contains(button)) throw new Error(ui("未读到贴文正文，请重试", "Could not read the post. Try again."));
      if (ids) {
        state.threadSources = controls.map((control) => {
          const node = control.closest('article')?.querySelector('[data-x2img-source]');
          if (!node || !node.isConnected) throw new Error("线程已更新，请重试");
          return { node, text: node.textContent };
        });
        syncObserver();
      }
      state.posts = posts;
      state.text = postText(posts);
      state.activate = showPanel(button, state, source);
      state.activate(state.entry, true);
    } catch (err) {
      if (signal.aborted) return;
      close(button);
      notify(err.message || ui("读取失败，请重试", "Could not read the post. Try again."));
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("button[data-x2img-summary], button[data-xink-thread], button[data-xink-reply]");
    if (!button || !event.isTrusted) return;
    event.preventDefault();
    event.stopPropagation();
    openAssistant(button, button.hasAttribute("data-xink-reply") ? "reply" : "summary");
  }, true);

  document.addEventListener("contextmenu", event => {
    const button = event.target.closest?.("button[data-x2img-summary]");
    if (!button || !event.isTrusted || !config?.enabled) return;
    event.preventDefault();
    event.stopPropagation();
    openAssistant(button, "question");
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
