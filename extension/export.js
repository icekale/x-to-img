// Single-post export runs in the isolated world. Only the custom template persists.
function initPostExport(options) {
  "use strict";
  const { extension, summaries, reading, notify } = options;
  const defaultTemplate = "# {author}\n\n{date}\n\n{summary}\n\n{text}\n\n{translation}\n\n{url}";
  let active = false;

  async function templateStore(value) {
    if (value !== undefined && (typeof value !== "string" || value.length > 4000)) return false;
    if (extension) {
      const message = { type: "xink-export-template" };
      if (value !== undefined) message.value = value;
      return chrome.runtime.sendMessage(message);
    }
    if (value === undefined) return typeof GM_getValue === "function" ? GM_getValue("xink-export-template-v1", "") : "";
    if (typeof GM_setValue !== "function") return false;
    GM_setValue("xink-export-template-v1", value);
    return true;
  }

  async function capture(button) {
    const english = button.dataset.lang === "en";
    const changed = english ? "The post changed. Try again." : "贴文已更新，请重试";
    const id = button.dataset.tweetId;
    const article = [...document.querySelectorAll('article[data-xink-post]')].find(row =>
      row.dataset.xinkPost === id && row.querySelector('[data-x2img-filter][aria-expanded="true"]'));
    if (!article || !/^\d+$/.test(id)) throw new Error(changed);
    const control = article.querySelector("[data-x2img-summary]");
    let post;
    if (control) {
      post = await summaries.readPost(control, AbortSignal.timeout(5000), english);
      if (post.truncated) throw new Error(english ? "Open the post to export the full text." : "请打开贴文详情后导出完整正文");
      if (post.id !== id || !post.text?.trim()) throw new Error(english ? "Could not read the post. Try again." : "读取正文失败，请重试");
    } else {
      const time = article.querySelector("time");
      const handle = article.dataset.xinkAuthor;
      post = { id, handle, author: handle, date: time?.dateTime || "", text: "" };
    }
    if (!article.isConnected || article.dataset.xinkPost !== id || article.hasAttribute("data-x2img-folded")) throw new Error(changed);
    const text = post.text.trim();
    const source = article.querySelector('[data-x2img-source="article"]') ||
      article.querySelector("[data-xink-reading]") || article.querySelector("[data-x2img-source]");
    const handle = post.handle || article.dataset.xinkAuthor;
    const author = post.author || article.querySelector('[data-testid="User-Name"] a')?.textContent.trim() || "";
    return { id, text, author, handle, date: post.date, url: `https://x.com/${handle || "i"}/status/${id}`,
      summary: summaries.existing(control, text), translation: source && reading.existing(source, text) || "" };
  }

  function formatPost(post, format, template, english) {
    const { author, handle, date, text, url, translation, summary } = post;
    const title = [author, handle && `@${handle}`].filter(Boolean).join(" ");
    if (format === "json") return JSON.stringify(post, null, 2);
    if (format === "custom") {
      const fields = { author: title, handle, date, text, url, translation, summary };
      let length = 0;
      return template.replace(/\{(\w+)\}/g, (match, name) => {
        const value = Object.hasOwn(fields, name) ? fields[name] || "" : match;
        length += value.length;
        if (length > 3000000) throw new Error(english ? "Template result too long" : "模板生成的内容过长，请减少重复字段");
        return value;
      });
    }
    if (format === "text") return [title, date, text, url].filter(Boolean).join("\n\n");
    return [`# ${title || "X"}`, date, format === "summary" && `## ${english ? "AI summary" : "AI 摘要"}\n\n${summary}`,
      `## ${english ? "Original" : "原文"}\n\n${text}`, format === "bilingual" && `## ${english ? "Translation" : "译文"}\n\n${translation}`,
      url].filter(Boolean).join("\n\n");
  }

  function open(post, saved, button, returnFocus) {
    const english = button.dataset.lang === "en";
    const tr = (zh, en) => english ? en : zh;
    const host = document.createElement("dialog");
    host.id = "xink-export";
    host.setAttribute("aria-label", tr("复制与导出", "Copy and export"));
    const privateRoot = document.createElement("div");
    const root = privateRoot.attachShadow({ mode: "closed" });
    privateRoot.dataset.theme = button.dataset.theme;
    root.innerHTML = `<style>
      :host{--ink:#0f1419;--paper:#fff;--muted:#536471;--rule:#cfd9de;color-scheme:light}
      :host([data-theme=dim]),:host([data-theme=black]){--ink:#eff3f4;--paper:#15202b;--muted:#a7b6c2;--rule:#40505e;color-scheme:dark}
      :host([data-theme=black]){--paper:#000;--rule:#333639}
      *{box-sizing:border-box}
      main{display:flex;flex-direction:column;width:min(660px,96vw);max-height:92dvh;color:var(--ink);background:var(--paper);font:15px/1.55 TwitterChirp,-apple-system,"PingFang SC",sans-serif}
      header,footer{display:flex;align-items:center;gap:12px;padding:10px 18px}
      header{border-bottom:1px solid var(--rule);font-size:20px;font-weight:700;justify-content:space-between}
      footer{border-top:1px solid var(--rule);justify-content:end}
      section{padding:16px 18px;overflow:auto;overscroll-behavior:contain}
      select,textarea,button{font:inherit;min-height:44px;color:inherit;background:var(--paper);border:1px solid var(--rule);border-radius:12px;padding:8px 12px}
      select,textarea{width:100%}textarea{resize:vertical;margin-top:12px}
      button{cursor:pointer;min-width:44px;font-weight:700;border-radius:24px}button:hover{background:#1d9bf01a}
      header button{border:none}footer button:last-child{background:var(--ink);color:var(--paper)}button:disabled{opacity:.5}
      pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:16px;line-height:1.7;user-select:text}
      small,output{font-size:14px;color:var(--muted);overflow-wrap:anywhere}output{flex:1}
      @media(max-width:520px){main{width:100vw;height:100dvh;max-height:100dvh}section{flex:1}}
    </style><main><header>${tr("复制与导出", "Copy and export")}<button aria-label="${tr("关闭", "Close")}">✕</button></header>
      <section><select aria-label="${tr("导出格式", "Export format")}"></select>
      <label hidden><textarea maxlength="4000" rows="5" aria-label="${tr("自定义模板", "Custom template")}"></textarea>
      <small>{author} {handle} {date} {text} {translation} {summary} {url}</small></label><pre dir="auto"></pre></section>
      <footer><output role="status"></output><button>${tr("下载", "Download")}</button><button>${tr("复制", "Copy")}</button></footer></main>`;
    host.append(privateRoot);
    const [close, download, copy] = root.querySelectorAll("button");
    const format = root.querySelector("select");
    const template = root.querySelector("textarea");
    const preview = root.querySelector("pre");
    const output = root.querySelector("output");
    const formats = { text: tr("纯文本", "Plain text"), markdown: "Markdown", bilingual: tr("双语 Markdown", "Bilingual Markdown"),
      summary: tr("摘要与原文", "Summary and original"), custom: tr("自定义模板", "Custom template"), json: "JSON" };
    for (const [key, label] of Object.entries(formats)) format.add(new Option(label, key));
    format.querySelector('[value=bilingual]').disabled = !post.translation;
    format.querySelector('[value=summary]').disabled = !post.summary;
    template.value = saved || defaultTemplate;
    function refresh() {
      template.parentElement.hidden = format.value !== "custom";
      output.textContent = "";
      try { preview.textContent = formatPost(post, format.value, template.value, english); }
      catch (error) { preview.textContent = ""; output.textContent = error.message; }
      copy.disabled = download.disabled = !preview.textContent.trim();
    }
    template.oninput = format.onchange = refresh;
    copy.onclick = download.onclick = async event => {
      if (!event.isTrusted) return;
      const custom = format.value === "custom" ? template.value : null;
      try {
        if (event.currentTarget === copy) {
          await navigator.clipboard.writeText(preview.textContent);
          output.textContent = tr("已复制", "Copied");
        } else {
          const ext = format.value === "json" ? "json" : format.value === "text" ? "txt" : "md";
          const link = document.createElement("a");
          link.href = URL.createObjectURL(new Blob([preview.textContent], { type: ext === "json" ? "application/json" : "text/plain;charset=utf-8" }));
          link.download = `xink-${post.id}.${ext}`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        }
        if (custom !== null && !await templateStore(custom)) output.textContent = tr("模板保存失败", "Template not saved");
      } catch (error) { output.textContent = error.message; }
    };
    close.onclick = () => host.close();
    host.addEventListener("keydown", event => event.stopPropagation());
    host.onclose = () => {
      active = false;
      host.remove();
      returnFocus?.focus({ preventScroll: true });
    };
    refresh();
    document.body.append(host);
    host.showModal();
  }

  document.addEventListener("click", async event => {
    if (!event.isTrusted || active) return;
    const button = event.target.closest?.("#x2img-filter-menu [data-xink-export]");
    if (!button) return;
    active = true;
    const returnFocus = document.querySelector('[data-x2img-filter][aria-expanded="true"]');
    try {
      const [post, saved] = await Promise.all([capture(button), templateStore().catch(() => "")]);
      open(post, saved, button, returnFocus);
    } catch (error) { active = false; notify(error.message); }
  }, true);
}
