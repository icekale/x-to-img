// Keep model information, the user's choice and the final send button isolated.
function initAnalysis(options) {
  "use strict";
  const { cloudRequest, readPost, weightedLength, openSettings, notify } = options;
  const cache = createResultCache(20);
  let config, dialog, cacheEnabled;

  function photos(row) {
    const sources = [...row.querySelectorAll('[data-testid="tweetPhoto"] img')].filter(image =>
      image.closest("article") === row && !image.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"], [data-x2img-unlocked]') &&
      !image.closest('div[role="link"]')?.querySelector('[data-testid="User-Name"]'));
    return [...new Set(sources.map(img => X2Translation.photoURL(img.currentSrc || img.src)).filter(Boolean))].slice(0, 4);
  }

  function thread(row) {
    const id = row.dataset.xinkPost;
    if (location.pathname.match(/^\/\w+\/status\/(\d+)\/?$/)?.[1] !== id) return [];
    const author = row.dataset.xinkAuthor;
    const rows = [...document.querySelectorAll('article[data-xink-post]')].filter(item => !item.parentElement.closest("article"));
    const eligible = item => author && item?.dataset.xinkAuthor === author && /^\d+$/.test(item.dataset.xinkPost) &&
      !item.hasAttribute("data-x2img-folded") && item.querySelector("[data-x2img-summary]");
    let start = rows.indexOf(row);
    if (start < 0 || !eligible(row)) return [];
    while (start > 0 && eligible(rows[start - 1])) start--;
    const posts = new Map();
    for (let i = start; eligible(rows[i]); i++) posts.set(rows[i].dataset.xinkPost, rows[i]);
    return [...posts.entries()];
  }

  function open(button) {
    const { tweetId: id, theme, lang } = button.dataset;
    if (dialog || !/^\d+$/.test(id)) return;
    const row = [...document.querySelectorAll(`article[data-xink-post="${id}"]:not([data-x2img-folded])`)]
      .find(item => item.querySelector('[data-x2img-filter][aria-expanded="true"]'));
    if (!row) return notify("贴文已更新，请重试");
    const t = (zh, en) => lang === "en" ? en : zh;
    const images = photos(row);
    const posts = thread(row);
    if (!images.length && posts.length < 2) return notify(t("没有符合条件的图片或作者线程", "No eligible image or author thread"));
    const focus = row.querySelector("[data-x2img-filter]");
    const host = document.createElement("dialog");
    dialog = host;
    host.id = "xink-analysis";
    host.setAttribute("aria-label", t("AI 分析", "AI analysis"));
    const container = document.createElement("div");
    container.dataset.theme = theme;
    host.append(container);
    const root = container.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>
      :host{--ink:#0f1419;--bg:#fff;--line:#cfd9de;--muted:#536471;--blue:#006ebc;display:block;color:var(--ink);background:var(--bg);font:15px/1.55 TwitterChirp,system-ui,sans-serif}
      :host([data-theme=dim]),:host([data-theme=black]){--ink:#f7f9f9;--bg:#15202b;--line:#536471;--muted:#adbfce;--blue:#62bfff;color-scheme:dark}
      :host([data-theme=black]){--bg:#000}*{box-sizing:border-box}main{width:min(540px,100vw);padding:12px 20px 22px;max-height:90dvh;overflow:auto;overscroll-behavior:contain}
      header,footer,.inputs{display:flex;gap:10px;align-items:center;flex-wrap:wrap}h2{font-size:20px;margin:0}button,select{border:1px solid var(--line);color:inherit;min-height:44px;padding:0 15px;font:inherit;border-radius:24px;cursor:pointer;background:var(--bg)}button{font-weight:650}button:hover{box-shadow:inset 0 0 0 50px #8999aa24}
      button:first-child{background:var(--ink);color:var(--bg)}header button:first-child{background:transparent;color:inherit;border:0;font-size:20px}select{flex:1;min-width:135px;border-radius:10px}p{color:var(--muted);overflow-wrap:anywhere}img{display:block;max-width:100%;max-height:230px;margin:12px auto;border-radius:14px}output{display:block;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;margin:16px 0}button:disabled{opacity:.6}[hidden]{display:none}
      @media(max-width:520px){main{height:100dvh;max-height:100dvh;padding:12px 14px 28px}}
    </style><main><header><button aria-label="${t("关闭", "Close")}">×</button><h2>${t("AI 分析", "AI analysis")}</h2></header>
    <img alt="${t("所选配图", "Selected photo")}" referrerpolicy="no-referrer"><div class="inputs"><select aria-label="${t("分析对象", "Source")}"></select>
    <select aria-label="${t("分析方式", "Analysis type")}"><option value="ocr">${t("识别文字", "Extract text")}</option><option value="image-analysis">${t("解读图片", "Describe image")}</option></select></div>
    <p></p><footer><button></button><button hidden>${t("复制", "Copy")}</button><button>${t("AI 设置", "AI settings")}</button></footer><output role="status" dir="auto"></output></main>`;
    const [close, send, copy, settings] = root.querySelectorAll("button");
    const [source, task] = root.querySelectorAll("select");
    const preview = root.querySelector("img");
    preview.onerror = () => { preview.hidden = true; };
    const notice = root.querySelector("p");
    const output = root.querySelector("output");
    images.forEach((_, i) => source.add(new Option(t(`图片 ${i + 1}`, `Photo ${i + 1}`), String(i))));
    if (posts.length > 1) source.add(new Option(t(`作者线程 · ${posts.length} 条`, `Thread · ${posts.length} posts`), "thread"));
    const ready = config?.enabled && config.endpoint;
    const sendLabel = t("发送并分析", "Send and analyze");
    let request;
    const lifetime = new AbortController();
    const leave = () => {
      lifetime.abort();
      request?.abort();
      host.close();
      host.remove();
      dialog = null;
      focus?.focus({ preventScroll: true });
    };
    host.onclose = () => { if (dialog === host) leave(); };
    host.oncancel = event => { event.preventDefault(); leave(); };
    host.onkeydown = event => event.stopPropagation();
    host.addEventListener("xink-dismiss", leave, { once: true });
    const pathname = location.pathname;
    window.navigation?.addEventListener("currententrychange", () => {
      if (location.pathname !== pathname) leave();
    }, { signal: lifetime.signal });
    window.addEventListener("popstate", leave, { signal: lifetime.signal });
    window.addEventListener("pagehide", leave, { signal: lifetime.signal });
    close.onclick = leave;
    settings.onclick = event => { if (event.isTrusted) { leave(); openSettings("ai"); } };
    copy.onclick = async event => {
      if (!event.isTrusted) return;
      try { await navigator.clipboard.writeText(output.textContent); notify(t("已复制", "Copied")); }
      catch { notify(t("请手动复制", "Select and copy manually")); }
    };
    function update() {
      const isThread = source.value === "thread";
      preview.hidden = task.hidden = isThread;
      if (!isThread) preview.src = images[source.selectedIndex];
      else preview.removeAttribute("src");
      send.textContent = sendLabel;
      copy.hidden = true;
      output.textContent = "";
      send.disabled = !ready || (isThread && posts.length > 50);
      if (!ready) {
        notice.textContent = t("请在 AI 设置中启用总结并配置模型。", "Enable summaries and configure a model in AI settings.");
        return;
      }
      if (isThread && posts.length > 50) {
        notice.textContent = t(`已加载 ${posts.length} 条，超过 50 条上限。请打开较短的线程。`, `${posts.length} posts exceed the 50-post limit. Open a shorter thread.`);
        return;
      }
      const scope = isThread ? t(`第 1–${posts.length} 条正文，仅发送完整线程，上限 50 条、60000 字符。`, `Full posts 1–${posts.length}. Limit 50 posts and 60,000 characters.`) :
        t("仅发送所选图片，长边最多 1600px。需要视觉模型，请先确认可分享受保护内容。", "Only the selected image, up to 1600px. Requires vision support. Check protected content before sharing.");
      notice.textContent = `${scope} ${config.model} · ${new URL(config.endpoint).host} · ${t("最多一次请求，可能计费。", "Up to one request. Charges may apply.")}`;
    }
    source.onchange = task.onchange = update;
    send.onclick = async event => {
      if (!event.isTrusted || !host.open || send.disabled) return;
      if (request) return request.abort();
      const controller = new AbortController();
      request = controller;
      const { signal } = controller;
      const isThread = source.value === "thread";
      const type = isThread ? "thread-analysis" : task.value;
      const job = { ...config, type };
      const stale = t("贴文已变化，请重新打开分析", "Post changed. Reopen analysis.");
      const current = () => row.isConnected && row.dataset.xinkPost === id && !row.hasAttribute("data-x2img-folded");
      source.disabled = task.disabled = true;
      send.textContent = t("取消", "Cancel");
      copy.hidden = true;
      output.textContent = t("正在分析…", "Analyzing…");
      try {
        if (!current()) throw new Error(stale);
        if (isThread) {
          job.posts = [];
          for (const [postId, article] of posts) {
            signal.throwIfAborted();
            const control = article.querySelector("[data-x2img-summary]");
            if (!control || control.dataset.tweetId !== postId || !article.isConnected) throw new Error(stale);
            const post = await readPost(control, signal);
            if (post.id !== postId || post.truncated || !post.text?.trim()) throw new Error(t("请先展开完整线程", "Expand the full thread first"));
            job.posts.push(post.text.trim());
          }
          const now = thread(row);
          if (!current() || now.length !== posts.length || posts.some(([key, node], i) => key !== now[i][0] || node !== now[i][1])) throw new Error(stale);
          if (weightedLength(job.posts.join("")) <= config.threshold && !confirm(t("线程较短，仍要分析吗？", "Analyze this short thread?"))) return;
        } else {
          job.photo = images[source.selectedIndex];
          if (!photos(row).includes(job.photo)) throw new Error(stale);
        }
        const key = JSON.stringify([id, job]);
        const result = await cache.run(key, signal, shared => cloudRequest(job, shared));
        signal.throwIfAborted();
        output.textContent = result;
        copy.hidden = false;
      } catch (error) {
        output.textContent = signal.aborted ? t("已取消", "Cancelled") : error.message;
        if (!isThread && /HTTP (400|415|422)/.test(error.message)) output.textContent += t("。请在 AI 设置中选择支持图片的总结模型。", " Select a vision-capable summary model in AI settings.");
      } finally {
        if (output.textContent === t("正在分析…", "Analyzing…")) output.textContent = "";
        request = null;
        source.disabled = task.disabled = false;
        send.textContent = sendLabel;
      }
    };
    update();
    document.body.append(host);
    host.showModal();
    close.focus();
  }

  document.addEventListener("click", event => {
    const button = event.target.closest?.("#x2img-filter-menu [data-xink-analyze]");
    if (event.isTrusted && button) open(button);
  }, true);
  return {
    configure(next, enabled) {
      if (JSON.stringify(config) !== JSON.stringify(next)) {
        dialog?.dispatchEvent(new Event("xink-dismiss"));
        config = next;
        cache.clear(enabled);
      } else if (cacheEnabled !== enabled) cache.clear(enabled);
      cacheEnabled = enabled;
    },
    clear: () => cache.clear(),
  };
}
