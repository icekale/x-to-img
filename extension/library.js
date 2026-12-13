// Private, page-local UI. Pass only post snapshots and explicit edits to storage.
function initLibrary(options) {
  "use strict";
  const { extension, summaries, reading, notify } = options;
  if (!extension && typeof GM_getValue !== "function") return;
  const statusNames = { unread: "未读", read: "已读", archived: "已归档" };
  const tabs = { saved: "收藏", later: "稍后阅读", history: "阅读历史" };
  const formats = { text: "纯文本", markdown: "Markdown", bilingual: "双语 Markdown", summary: "摘要与原文", custom: "自定义模板", json: "JSON" };
  const incognito = extension ? chrome.extension?.inIncognitoContext : typeof GM_info !== "undefined" && GM_info.isIncognito;
  let dialog;
  let policy;
  let lastVisit = "";
  let visitTimer;
  let tracking = false;
  let policyRequest = 0;

  async function store(type, params = {}) {
    const action = { type, ...params };
    if (!extension) return XinkLibraryStore.request(action);
    const response = await chrome.runtime.sendMessage({ type: "xink-library", action });
    if (!response || response.error) throw new Error(response?.error || "无法连接阅读库");
    return response.result;
  }

  function detailId() {
    return location.pathname.match(/^\/\w+\/status\/(\d+)\/?$/)?.[1] || "";
  }

  function scheduleVisit() {
    const id = detailId();
    if (id !== lastVisit) lastVisit = "";
    if (incognito || !policy?.enabled || document.hidden || !id || lastVisit === id || visitTimer) return;
    visitTimer = setTimeout(async () => {
      visitTimer = null;
      if (detailId() !== id) return scheduleVisit();
      if (!policy.enabled || document.hidden) return;
      const article = document.querySelector(`article[data-xink-post="${id}"]:not([data-x2img-folded])`);
      if (!article) return;
      const own = selector => [...article.querySelectorAll(selector)].find(node =>
        node.closest("article") === article && !node.closest('[data-testid="quoteTweet"]'));
      const time = own("time");
      const handle = time?.closest("a")?.pathname.match(/^\/(\w+)\/status\//)?.[1] || article.dataset.xinkAuthor || "";
      const body = own('[data-xink-full], [data-testid="twitterArticleRichTextView"], .x-article-body') || own('[data-testid="tweetText"]');
      if (!body && !time) return;
      const name = own('[data-testid="User-Name"]');
      const post = { id, handle, author: name?.querySelector("a")?.textContent.trim().slice(0, 300) || handle,
        date: time?.dateTime || "", text: (body?.textContent || "").slice(0, 3000) };
      lastVisit = id;
      try { await store("visit", { post, epoch: policy.epoch }); }
      catch { notify("阅读历史保存失败，请检查本地存储空间"); }
    }, 400);
  }
  const observer = new MutationObserver(scheduleVisit);
  function configureHistory(next) {
    policyRequest++;
    policy = next;
    if (next.enabled !== tracking) {
      tracking = next.enabled;
      if (tracking) observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-xink-post"] });
      else observer.disconnect();
    }
    scheduleVisit();
  }
  async function refreshPolicy() {
    const request = ++policyRequest;
    try {
      const next = await store("policy");
      if (request === policyRequest) configureHistory(next);
    }
    catch { notify("无法读取本机阅读历史设置"); }
  }
  window.navigation?.addEventListener("currententrychange", scheduleVisit);
  window.addEventListener("popstate", scheduleVisit);
  window.addEventListener("pagehide", () => { clearTimeout(visitTimer); visitTimer = null; });
  setInterval(() => { if (!document.hidden) refreshPolicy(); }, 3600000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshPolicy(); });
  if (!extension && typeof GM_addValueChangeListener === "function") {
    GM_addValueChangeListener("xink-visits-v1", (_, before, after, remote) => {
      if (remote && before?.epoch !== after?.epoch) refreshPolicy();
    });
  }
  if (extension) chrome.runtime.onMessage.addListener(message => {
    if (message?.type === "xink-refresh-history") refreshPolicy();
  });
  refreshPolicy();

  function download(name, content) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: name.endsWith(".json") ? "application/json" : "text/plain;charset=utf-8" }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  function formatPost(post, format, template) {
    const { author, handle, date, text, url, translation, summary, note } = post;
    const title = [author, handle && `@${handle}`].filter(Boolean).join(" ");
    const labels = [post.group, post.tags].filter(Boolean).join(" · ");
    if (format === "json") return JSON.stringify(post, null, 2);
    if (format === "custom") {
      const fields = { author: title, handle, date, text, url, translation, summary, note, group: post.group, tags: post.tags };
      let length = 0;
      return template.replace(/\{(\w+)\}/g, (match, name) => {
        const value = Object.hasOwn(fields, name) ? fields[name] || "" : match;
        length += value.length;
        if (length > 3000000) throw new Error("模板生成的内容过长，请减少重复字段");
        return value;
      });
    }
    if (format === "text") return [title, date, text, labels, note, url].filter(Boolean).join("\n\n");
    return [`# ${title || "X"}`, date, format === "summary" && `## AI 摘要\n\n${summary}`,
      `## 原文\n\n${text}`, format === "bilingual" && `## 译文\n\n${translation}`,
      labels, note && `## 备注\n\n${note}`, url].filter(Boolean).join("\n\n");
  }

  async function capture(button) {
    const id = button.dataset.tweetId;
    const article = [...document.querySelectorAll('article[data-xink-post]')].find(row =>
      row.dataset.xinkPost === id && row.querySelector('[data-x2img-filter][aria-expanded="true"]'));
    if (!article || !/^\d+$/.test(id)) throw new Error("贴文已更新，请重试");
    const control = article.querySelector("[data-x2img-summary]");
    let post;
    if (control) {
      post = await summaries.readPost(control, AbortSignal.timeout(5000));
      if (post.truncated) throw new Error("请打开贴文详情后保存完整正文");
      if (post.id !== id || !post.text?.trim()) throw new Error("读取正文失败，请重试");
    } else {
      const time = article.querySelector("time");
      const handle = article.dataset.xinkAuthor;
      post = { id, handle, author: handle, date: time?.dateTime || "", text: "" };
    }
    if (!article.isConnected || article.dataset.xinkPost !== id || article.hasAttribute("data-x2img-folded")) throw new Error("贴文已更新，请重试");
    const text = post.text.trim();
    const source = article.querySelector('[data-x2img-source="article"]') ||
      article.querySelector("[data-xink-reading]") || article.querySelector("[data-x2img-source]");
    const handle = post.handle || article.dataset.xinkAuthor;
    const author = post.author || article.querySelector('[data-testid="User-Name"] a')?.textContent.trim() || "";
    return { id, text, author, handle, date: post.date, url: `https://x.com/${handle || "i"}/status/${id}`,
      summary: summaries.existing(control, text), translation: source && reading.existing(source, text) || "" };
  }

  async function activate(event) {
    const button = event.target.closest?.("[data-xink-library]");
    if (!event.isTrusted || !button || dialog || (event.type === "keydown" && !["Enter", " "].includes(event.key))) return;
    if (event.type === "keydown" && button.tagName === "BUTTON") return;
    event.preventDefault();
    const action = button.dataset.xinkLibrary;
    const returnFocus = button.closest("#x2img-filter-menu") ? document.querySelector('[data-x2img-filter][aria-expanded="true"]') : button;
    try {
      if (action === "open") return await open(action, null, returnFocus);
      const post = await capture(button);
      if (action === "later") {
        const added = await store("later", { post: { ...post, summary: "", translation: "" } });
        notify(added ? "已加入稍后阅读" : "已在稍后阅读中");
      } else await open(action, post, returnFocus);
    } catch (error) { notify(error.message); }
  }
  document.addEventListener("click", activate, true);
  document.addEventListener("keydown", activate, true);

  const css = `
    :host{--ink:#0f1419;--paper:#fff;--muted:#536471;--rule:#cfd9de;--blue:#0069b2;--hover:#1d9bf016;color-scheme:light}
    :host([data-dark]){--ink:#eff3f4;--paper:#15202b;--muted:#a7b6c2;--rule:#40505e;--blue:#64bcff;color-scheme:dark}
    :host([data-black]){--paper:#000;--rule:#333639}
    *{box-sizing:border-box}
    main{display:flex;flex-direction:column;width:min(660px,96vw);height:min(800px,92dvh);color:var(--ink);background:var(--paper);font:15px/1.55 TwitterChirp,-apple-system,"PingFang SC",sans-serif}
    header,nav,footer,.row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    header{padding:12px 16px;border-bottom:1px solid var(--rule)}
    h2{font-size:20px;line-height:1.4;margin:0;flex:1}
    button,a{min-height:44px;cursor:pointer;font:inherit;color:var(--blue);text-decoration:none;font-weight:600;background:transparent;border:0;border-radius:22px;padding:7px 12px}
    button:hover,a:hover{background:var(--hover)}
    header button{font-size:20px;line-height:1}
    button.primary{background:var(--ink);color:var(--paper)}
    button[aria-pressed=true]{color:var(--ink);box-shadow:inset 0 -3px #1d9bf0;border-radius:0}
    nav{justify-content:space-evenly;border-bottom:1px solid var(--rule);gap:0}
    nav button{color:var(--muted);padding:12px}
    button.danger{color:#eb3653}
    button:disabled{opacity:.55;cursor:default}
    fieldset{padding:0;margin:0;border:0;min-width:0}
    label{display:block;font-weight:600;margin:12px 0 6px}
    label:has(input[type=checkbox]){display:flex;align-items:center;min-height:44px;gap:6px;margin:0}
    input,textarea,select{font:inherit;color:inherit;background:var(--paper);max-width:100%;min-width:0;border:1px solid var(--rule);padding:9px 10px;border-radius:12px;accent-color:#1d9bf0}
    input:focus,textarea:focus,select:focus,button:focus-visible{outline:2px solid #1d9bf0}
    textarea,input:not([type=checkbox]){width:100%;font-weight:400}textarea{display:block;resize:vertical}
    .row>*{flex:1 1 120px}.row>button,.row>a{flex:0 0 auto}
    article .row{gap:4px}article .row select{flex:0 1 auto;padding:6px 8px;font-size:14px}
    article .row button,article .row a{font-size:14px;padding-inline:7px}
    .bar input[type=search]{flex:2 1 160px;border-radius:22px;padding-inline:15px}
    .bar .row:first-child select{flex:1 1 90px}
    .bar{padding:12px 18px;border-bottom:1px solid var(--rule)}
    section{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:0 18px 16px}
    section:focus{outline:none}
    article{padding:14px 0;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
    article>button{display:block;text-align:start;font-size:16px;font-weight:400;color:inherit;padding:6px 0;width:100%;border-radius:6px}
    small,.hint{display:block;font-size:14px;color:var(--muted);overflow-wrap:anywhere}
    footer{padding:10px 16px;border-top:1px solid var(--rule)}
    output{padding:0 16px;color:var(--blue);overflow-wrap:anywhere}
    pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:16px;line-height:1.7;user-select:text}
    .reader{font-size:17px;line-height:1.8}
    [hidden],:is(nav,footer,.bar,output):empty{display:none!important}
    @media(max-width:460px){main{height:100dvh;width:100vw}footer,header,.bar{padding:8px 10px}button,a{padding:7px 9px}section{padding-inline:14px}nav button{padding:10px 6px}input,textarea{font-size:16px}}
  `;

  async function open(action, post, returnFocus) {
    const initial = await store("list");
    if (dialog) return;
    const host = document.createElement("dialog");
    host.id = "xink-library";
    host.setAttribute("aria-label", "Xink 阅读库");
    const background = getComputedStyle(document.body).backgroundColor.match(/\d+/g)?.slice(0, 3).map(Number);
    const privateRoot = document.createElement("div");
    privateRoot.toggleAttribute("data-dark", background?.[0] < 128);
    privateRoot.toggleAttribute("data-black", background?.every(channel => channel < 10));
    const root = privateRoot.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>${css}</style><main>
      <header><button aria-label="返回" hidden>←</button><h2></h2><button aria-label="关闭">✕</button></header>
      <nav></nav><fieldset class="bar"></fieldset><section tabindex="0"></section><output role="status"></output><footer></footer>
      </main>`;
    host.append(privateRoot);
    dialog = host;
    const [back, close] = root.querySelectorAll("header button");
    const nav = root.querySelector("nav");
    const bar = root.querySelector("fieldset");
    const body = root.querySelector("section");
    const footer = root.querySelector("footer");
    const output = root.querySelector("output");
    let data = initial;
    let tab = "saved";
    let query = "", group = "", date = "", status = "";
    let finish;
    let progressWrite = Promise.resolve();
    let busy = false;
    let view = 0;
    const report = error => { output.textContent = error.message || "保存失败，请检查本机存储空间"; };
    const clear = () => {
      finish?.();
      finish = null;
    };
    host.onclose = () => {
      clear();
      host.remove();
      dialog = null;
      returnFocus?.focus({ preventScroll: true });
    };
    close.onclick = () => { clear(); host.close(); };
    host.oncancel = clear;
    host.addEventListener("keydown", event => event.stopPropagation());
    function screen(title, parent) {
      clear();
      view++;
      root.querySelector("h2").textContent = title;
      back.hidden = !parent;
      back.onclick = parent || null;
      for (const node of [nav, bar, body, output, footer]) node.replaceChildren();
      body.onscroll = null;
      body.scrollTop = 0;
    }
    function node(parent, tag, text, className) {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (className) el.className = className;
      parent.append(el);
      return el;
    }
    function button(parent, title, run, style) {
      const el = node(parent, "button", title, style);
      el.onclick = async event => {
        if (!event.isTrusted || busy) return;
        try { await run(); } catch (error) { report(error); }
      };
      return el;
    }
    function select(parent, name, options, value) {
      const el = node(parent, "select");
      el.setAttribute("aria-label", name);
      for (const [key, title] of Object.entries(options)) el.add(new Option(title, key));
      el.value = value;
      return el;
    }
    function check(parent, label, checked) {
      const wrap = node(parent, "label");
      const el = node(wrap, "input");
      el.type = "checkbox";
      el.checked = checked;
      wrap.append(` ${label}`);
      return el;
    }
    function link(parent, item) {
      const a = node(parent, "a", "查看原帖");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    async function update(type, params, then) {
      if (busy) return;
      busy = true;
      const here = view;
      root.querySelector("main").inert = true;
      try {
        await progressWrite;
        if (params.id) params.revision = data.entries[params.id]?.revision;
        const result = await store(type, params);
        data = await store("list");
        if (here === view && host.open) then(result);
      } catch (error) { report(error); }
      finally { busy = false; root.querySelector("main").inert = false; }
    }
    function list() {
      screen("阅读库");
      for (const [key, label] of Object.entries(tabs)) {
        button(nav, label, () => {
          tab = key;
          resetFilters();
          list();
        }).setAttribute("aria-pressed", String(tab === key));
      }
      const history = tab === "history";
      const later = tab === "later";
      const items = Object.values(history ? data.history : data.entries)
        .filter(item => history || (later ? item.status : item.starred))
        .sort((a, b) => history ? b.visited - a.visited : b.saved - a.saved);
      const row = node(bar, "div", "", "row");
      const search = node(row, "input");
      search.type = "search";
      search.placeholder = history ? "搜索作者或正文" : "搜索阅读库";
      search.setAttribute("aria-label", history ? search.placeholder : "搜索全文、作者、标签或备注");
      search.value = query;
      search.oninput = () => { query = search.value; render(); };
      if (history) {
        const day = node(row, "input");
        day.type = "date";
        day.setAttribute("aria-label", "访问日期");
        day.value = date;
        day.onchange = () => { date = day.value; render(); };
        const prefs = node(bar, "div", "", "row");
        const enabled = check(prefs, "记录贴文详情", data.enabled);
        const days = select(prefs, "保留时间", { 7: "保留 7 天", 30: "保留 30 天", 90: "保留 90 天" }, data.days);
        enabled.onchange = days.onchange = () => {
          if (+days.value < data.days && !confirm(`缩短至 ${days.value} 天会立即删除更早的记录，继续吗？`)) {
            days.value = data.days;
            return;
          }
          return update("history", { enabled: enabled.checked, days: +days.value }, next => {
            configureHistory(next);
            list();
          });
        };
        button(prefs, "清空历史", () => {
          if (!confirm("清空本机阅读历史？")) return;
          lastVisit = detailId();
          return update("clear-history", {}, next => { configureHistory(next); list(); });
        }, "danger");
        node(bar, "small", "仅记录详情页，最多 1000 条或 2 MiB。关闭后暂停新增。");
      } else if (later) {
        const filter = select(row, "阅读状态", { "": "全部状态", ...statusNames }, status);
        filter.onchange = () => { status = filter.value; render(); };
      } else {
        const groups = [...new Set(items.map(item => item.group).filter(Boolean))];
        if (!groups.includes(group)) group = "";
        const filter = select(row, "分组", Object.fromEntries([["", "全部分组"], ...groups.map(name => [name, name])]), group);
        filter.onchange = () => { group = filter.value; render(); };
      }
      function render() {
        body.replaceChildren();
        body.scrollTop = 0;
        const matches = items.filter(item => {
          if (group && item.group !== group || status && item.status !== status) return false;
          if (date) {
            const visit = new Date(item.visited);
            const local = new Date(visit.getTime() - visit.getTimezoneOffset() * 60000);
            if (local.toISOString().slice(0, 10) !== date) return false;
          }
          return [item.author, `@${item.handle}`, item.text, item.tags, item.group, item.note, item.summary, item.translation]
            .join("\n").toLowerCase().includes(query.trim().toLowerCase());
        });
        if (!matches.length) node(body, "p", items.length ? "没有匹配的记录" : history ? "暂无阅读历史" : "从贴文的漏斗菜单收藏或加入稍后阅读。", "hint");
        let offset = 0;
        function more() {
          for (const item of matches.slice(offset, offset + 40)) {
            const card = node(body, "article");
            const when = new Date(history ? item.visited : item.saved).toLocaleDateString();
            node(card, "strong", `${item.author} @${item.handle}`);
            node(card, "small", [when, item.group, item.tags, later && `${statusNames[item.status]} · ${Math.round(item.progress * 100)}%`].filter(Boolean).join(" · "));
            button(card, (item.text || "媒体贴文").slice(0, 160), () => read(item, history));
            const controls = node(card, "div", "", "row");
            if (!history) button(controls, "编辑", () => edit(item));
            if (later) {
              const choice = select(controls, "更改阅读状态", statusNames, item.status);
              choice.onchange = () => update("save", { id: item.id, revision: item.revision, item: { ...item, status: choice.value } }, list);
            }
            if (!history) button(controls, "复制与导出", () => exportPost(item));
            link(controls, item);
          }
          offset += 40;
          if (offset < matches.length) {
            const next = button(body, "加载更多", () => { next.remove(); more(); });
          }
        }
        more();
      }
      render();
      if (history) return;
      button(footer, "导出阅读库", () => {
        const entries = Object.values(data.entries);
        download("xink-library.json", JSON.stringify({ format: "xink-library-v1", entries }, null, 2));
      });
      const file = node(footer, "input");
      file.type = "file";
      file.hidden = true;
      file.accept = ".json";
      file.onchange = async () => {
        const selected = file.files[0];
        file.value = "";
        if (!selected) return;
        try {
          if (selected.size > 20000000) throw new Error("文件超过 20 MB");
          const backup = JSON.parse(await selected.text());
          if (!file.isConnected || !confirm("合并收藏和稍后阅读？已存在的记录会跳过。")) return;
          await update("import", { backup }, count => { list(); output.textContent = `已导入 ${count} 条`; });
        } catch (err) { report(err); }
      };
      button(footer, "导入阅读库", () => file.click());
    }

    function read(item, history) {
      screen(history ? "历史片段" : "阅读", list);
      node(body, "h3", `${item.author} @${item.handle}`);
      node(body, "small", item.date);
      for (const [label, value] of [["摘要", item.summary], ["正文", item.text], ["译文", item.translation], ["备注", item.note]]) {
        if (!value) continue;
        node(body, "strong", label);
        node(body, "pre", value, "reader").dir = "auto";
      }
      link(footer, item);
      if (history) return;
      button(footer, "编辑", () => edit(item));
      button(footer, "复制与导出", () => exportPost(item));
      if (!item.status) return;
      let timer;
      let last = item.progress;
      const persist = () => {
        clearTimeout(timer);
        const height = body.scrollHeight - body.clientHeight;
        const progress = height <= 1 || height - body.scrollTop <= 2 ? 1 : Math.max(0, body.scrollTop / height);
        if (!body.clientHeight || progress === last) return;
        last = item.progress = progress;
        if (progress === 1 && item.status === "unread") item.status = "read";
        progressWrite = progressWrite.then(async () => {
          item.revision = await store("progress", { id: item.id, revision: item.revision, value: progress });
        }).catch(error => notify(error.message));
      };
      body.scrollTop = item.progress * (body.scrollHeight - body.clientHeight);
      body.onscroll = () => { clearTimeout(timer); timer = setTimeout(persist, 400); };
      finish = persist;
    }

    function edit(item, snapshot) {
      screen("编辑收藏", list);
      node(body, "h3", `${item.author} @${item.handle}`);
      node(body, "p", (item.text || "媒体贴文").slice(0, 180), "hint");
      const flags = node(body, "div", "", "row");
      const starred = check(flags, "收藏到 Xink", Boolean(snapshot || item.starred));
      const later = select(flags, "稍后阅读", { "": "不加入稍后阅读", ...statusNames }, item.status || "");
      function field(title, name, max) {
        const el = node(node(body, "label", title), name === "note" ? "textarea" : "input");
        el.value = item[name] || "";
        el.maxLength = max;
        if (name === "note") el.rows = 4;
        return el;
      }
      const folder = field("分组", "group", 100);
      const tags = field("标签（用逗号分隔）", "tags", 500);
      const note = field("个人备注", "note", 10000);
      const extra = {};
      for (const [key, label] of [["translation", "译文"], ["summary", "摘要"]]) {
        const value = snapshot?.[key] || item[key];
        if (value) extra[key] = check(body, `保存${label}`, Boolean(item[key]));
      }
      button(footer, "保存", async () => {
        if (!starred.checked && !later.value) throw new Error("请选择收藏或稍后阅读状态");
        const next = { ...item, starred: starred.checked, group: folder.value.trim(), tags: tags.value.trim(),
          note: note.value, status: later.value };
        for (const [key, field] of Object.entries(extra)) next[key] = field.checked ? snapshot?.[key] || item[key] : "";
        await update("save", { id: item.id, revision: item.revision, item: next }, () => {
          tab = next.starred ? "saved" : "later";
          resetFilters();
          list();
          output.textContent = "已保存到阅读库";
        });
      }, "primary");
      if (item.revision) button(footer, "删除记录", () => {
        if (confirm("从收藏和稍后阅读中删除这条记录及备注？")) return update("delete", { id: item.id, revision: item.revision }, list);
      }, "danger");
    }

    function resetFilters() {
      query = group = date = status = "";
    }

    function exportPost(item) {
      screen("复制与导出", list);
      const format = select(bar, "导出格式", formats, "text");
      format.querySelector('[value=bilingual]').disabled = !item.translation;
      format.querySelector('[value=summary]').disabled = !item.summary;
      const includeNotes = check(bar, "包含个人备注、分组和标签", false);
      includeNotes.parentElement.hidden = !(item.note || item.group || item.tags);
      const custom = node(body, "label", "自定义模板");
      const template = node(custom, "textarea");
      template.maxLength = 4000;
      template.rows = 5;
      template.value = data.template;
      node(custom, "small", "{author} {handle} {date} {text} {translation} {summary} {note} {group} {tags} {url}");
      const preview = node(body, "pre");
      const refresh = () => {
        custom.hidden = format.value !== "custom";
        output.textContent = "";
        const exported = { ...item };
        delete exported.revision;
        if (!includeNotes.checked) {
          delete exported.note;
          delete exported.group;
          delete exported.tags;
        }
        try { preview.textContent = formatPost(exported, format.value, template.value); }
        catch (error) { preview.textContent = ""; report(error); }
        for (const control of footer.children) control.disabled = !preview.textContent.trim();
      };
      template.oninput = format.onchange = includeNotes.onchange = refresh;
      const remember = async () => {
        if (format.value === "custom" && template.value !== data.template) {
          await store("template", { value: template.value });
          data.template = template.value;
        }
      };
      button(footer, "复制", async () => {
        await navigator.clipboard.writeText(preview.textContent);
        output.textContent = "已复制";
        await remember();
      }, "primary");
      button(footer, "下载", async () => {
        const ext = format.value === "json" ? "json" : format.value === "text" ? "txt" : "md";
        download(`xink-${item.id}.${ext}`, preview.textContent);
        await remember();
      });
      refresh();
    }
    document.body.append(host);
    if (post) {
      const previous = data.entries[post.id];
      const item = { ...previous, ...post, summary: previous?.summary || "", translation: previous?.translation || "" };
      if (action === "save") edit(item, post);
      else exportPost({ ...item, summary: post.summary || item.summary, translation: post.translation || item.translation });
    } else list();
    host.showModal();
  }
}
