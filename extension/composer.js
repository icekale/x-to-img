(() => {
  "use strict";

  const service = X2Translation;
  const { extension, providers, languages } = service;
  const optionsPage = extension && location.protocol === "chrome-extension:";
  // X's rebuilt web client writes posts in a plain textarea.
  const textField = '[data-composer] textarea[writingsuggestions]';
  const tweetField = `:is([data-testid^="tweetTextarea"], ${textField})`;
  const editable = ':is([contenteditable="true"], [contenteditable="plaintext-only"], [contenteditable=""])';
  const editorSelector = `${tweetField} ${editable}, ${editable}:is(${tweetField}, [role="textbox"], .public-DraftEditor-content), ${textField}`;
  const replyDialog = '[role="dialog"], [aria-modal="true"], [data-modal-slot-surface]';
  const submitSelector = '[data-testid="tweetButtonInline"], [data-testid="tweetButton"], [data-composer] button[class*="bg-btn-primary"]';
  const toolbarSelector = '[data-testid="toolBar" i]';
  const instances = new Map();
  const insertingReply = new WeakSet();
  let config;
  let settingsHost;

  function ui(zh, en) {
    return document.documentElement.dataset.xinkLang === "en" ? en : zh;
  }

  // These dialogs live in separate shadow roots. Their hosts inherit the
  // current Xink palette from the timeline, even when X changes theme.
  const dialogUI = {
    closeIcon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    css: `
      :host{display:block}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      main,form{display:flex;flex-direction:column;width:min(var(--width),96vw);max-height:92dvh}
      header,footer{display:flex;align-items:center;gap:10px;padding:8px 20px;flex:none}
      header{border-bottom:1px solid var(--line)}
      h2{font-size:20px;line-height:1.25;margin:0;overflow-wrap:anywhere}
      section{min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px 20px}
      footer{border-top:1px solid var(--line);justify-content:flex-end;flex-wrap:wrap;padding-block:12px}
      select,textarea,button{color:inherit;font:inherit;min-height:44px;border:1px solid var(--edge);border-radius:10px;background:var(--paper);padding:8px 12px}
      select,textarea{width:100%;min-width:0}
      button,select{cursor:pointer}
      button{min-width:44px;font-weight:650;border-radius:999px;padding:8px 16px}
      button:enabled:hover{background:var(--hover)}
      button.primary{background:var(--ink);color:var(--paper);border-color:transparent}
      button.primary:enabled:hover{background:var(--ink);opacity:.86}
      button:disabled{opacity:.55;cursor:default}
      header button{display:grid;place-items:center;border:none;width:44px;padding:0;margin-left:-10px;flex:none}
      :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
      small,p,output{font-size:14px;color:var(--muted);overflow-wrap:anywhere}
      @media(max-width:520px){
        main,form{width:100vw;height:100dvh;max-height:100dvh}
        header,section,footer{padding-inline:16px}
        h2{font-size:18px}
        section{flex:1}
        footer{gap:8px;padding-bottom:max(12px,env(safe-area-inset-bottom))}
        footer button{padding-inline:12px;font-size:14px}
      }`,
  };

  function addChoices(select, choices, selected) {
    for (const [value, name] of Object.entries(choices)) select.add(new Option(name, value));
    select.value = selected;
  }

  function userscriptAccessHint(label, host = label("API 域名", "this host")) {
    return label(
      `油猴已拦截请求。请重试并允许访问 ${host}。若无弹窗，请检查「Xink → 设置 → XHR 安全」中的域名黑白名单。`,
      `Tampermonkey blocked the request. Retry and allow access to ${host}. If no prompt appears, check Xink → Settings → XHR Security.`
    );
  }

  function setupModelPicker(form, readProfile, label) {
    const { model, endpoint, customKey, modelsPath } = form.elements;
    const fetchButton = form.querySelector("[data-models]");
    const list = form.querySelector("#model-options");
    const status = form.querySelector("#model-status");
    let models = [];
    let matches = [];
    let active = -1;
    let first = 0;
    let loading;

    // Keep a small window even when the selected model is last in a large
    // catalog. Anchor to an overlapping row because long model IDs can wrap.
    const windowSize = 64;
    function renderOptions(start, scrolling = false) {
      const next = Math.max(0, Math.min(start, matches.length - windowSize));
      const anchor = Math.max(next, first);
      const offset = scrolling ? list.children[anchor - first].offsetTop - list.scrollTop : 0;
      first = next;
      const end = Math.min(first + windowSize, matches.length);
      const fragment = document.createDocumentFragment();
      for (let index = first; index < end; index++) {
        const item = document.createElement("div");
        item.id = `model-${index}`;
        item.setAttribute("role", "option");
        item.setAttribute("aria-posinset", index + 1);
        item.setAttribute("aria-setsize", matches.length);
        if (index === active) item.setAttribute("aria-selected", "true");
        item.textContent = matches[index];
        fragment.append(item);
      }
      list.replaceChildren(fragment);
      if (scrolling) list.scrollTop = list.children[anchor - first].offsetTop - offset;
      if (active >= first && active < end) model.setAttribute("aria-activedescendant", `model-${active}`);
      else model.removeAttribute("aria-activedescendant");
    }
    list.onscroll = () => {
      if (list.hidden || matches.length <= windowSize) return;
      if (first > 0 && list.scrollTop < 100) renderOptions(first - windowSize / 2, true);
      else if (first + windowSize < matches.length && list.scrollTop + list.clientHeight >= list.scrollHeight - 100) {
        renderOptions(first + windowSize / 2, true);
      }
    };

    function close() {
      list.hidden = true;
      model.setAttribute("aria-expanded", "false");
      model.removeAttribute("aria-activedescendant");
      active = -1;
    }

    function highlight(index) {
      if (index < 0 || index >= matches.length) return;
      if (index < first || index >= first + windowSize) renderOptions(index - windowSize / 2);
      list.children[active - first]?.removeAttribute("aria-selected");
      active = index;
      const option = list.children[index - first];
      option.setAttribute("aria-selected", "true");
      model.setAttribute("aria-activedescendant", option.id);
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
      }
    }

    function show(all = false) {
      if (!models.length) return;
      const query = model.value.trim().toLowerCase();
      matches = all ? models : models.filter((id) => id.toLowerCase().includes(query));
      status.textContent = matches.length ? "" : label("列表中没有匹配项，将使用手动输入的模型 ID", "No match. Using your model ID.");
      close();
      if (!matches.length) return;
      const exact = matches.findIndex((id) => id.toLowerCase() === query);
      renderOptions(exact - windowSize / 2);
      list.hidden = false;
      list.scrollTop = 0;
      model.setAttribute("aria-expanded", "true");
      const bounds = model.getBoundingClientRect();
      const header = form.querySelector("header");
      const top = header.offsetHeight ? header.getBoundingClientRect().bottom : form.getRootNode().host.closest(".body").getBoundingClientRect().top;
      const above = bounds.top - top - 6;
      const below = form.querySelector("footer").getBoundingClientRect().top - bounds.bottom - 6;
      list.toggleAttribute("data-above", below < 210 && above > below);
      list.style.maxHeight = `${Math.min(210, Math.max(44, above, below))}px`;
      if (exact >= 0) highlight(exact);
      else if (!all && query && matches.length === 1) highlight(0);
    }

    function choose(id) {
      if (id && model.value !== id) {
        model.value = id;
        model.dispatchEvent(new Event("change", { bubbles: true }));
      }
      close();
    }

    model.onfocus = () => show(true);
    model.onclick = () => { if (list.hidden) show(true); };
    model.oninput = () => show();
    model.onblur = () => choose(matches[active]);
    model.onkeydown = (event) => {
      if (event.isComposing || !models.length) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (list.hidden) show(true);
        let next = active + (event.key === "ArrowDown" ? 1 : -1);
        if (active < 0 && event.key === "ArrowUp") next = matches.length - 1;
        highlight((next + matches.length) % matches.length);
      } else if (!list.hidden && (event.key === "Enter" || event.key === "Escape")) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === "Escape") close();
        else choose(matches[active]);
      }
    };
    list.onmousedown = (event) => event.preventDefault();
    list.onclick = (event) => {
      const item = event.target.closest('[role="option"]');
      if (item) choose(item.textContent);
    };

    function reset() {
      loading?.abort();
      loading = null;
      models = [];
      fetchButton.textContent = label("拉取模型列表", "Fetch models");
      matches = [];
      list.replaceChildren();
      status.textContent = "";
      fetchButton.disabled = false;
      close();
    }
    endpoint.addEventListener("input", reset);
    customKey.addEventListener("input", reset);
    modelsPath.addEventListener("input", reset);
    fetchButton.onclick = async (event) => {
      if (!event.isTrusted) return;
      reset();
      loading = new AbortController();
      const { signal } = loading;
      fetchButton.disabled = true;
      status.textContent = label("正在拉取模型列表…", "Fetching models…");
      try {
        const ids = await service.listModels(readProfile(), signal);
        if (signal.aborted) return;
        model.focus();
        models = ids;
        fetchButton.textContent = label("刷新模型列表", "Refresh models");
        const query = model.value.trim().toLowerCase();
        const filterTyped = query && !models.includes(model.value) && models.some((id) => id.toLowerCase().includes(query));
        show(!filterTyped);
        status.textContent = label(`已获取 ${ids.length} 个模型`, `${ids.length} models found`);
      } catch (err) {
        if (!signal.aborted) {
          status.textContent = err.blockedHost ? userscriptAccessHint(label, err.blockedHost)
            : err.message + label("，可手动填写模型 ID", ". Enter a model ID manually.");
          status.scrollIntoView({ block: "nearest" });
        }
      } finally {
        if (!signal.aborted) {
          fetchButton.disabled = false;
          loading = null;
        }
      }
    };
    return reset;
  }

  function diagnosisLines(result, label) {
    const address = label("地址格式", "Address");
    const access = label("域名访问", "Host access");
    const valid = label("有效", "Valid");
    if (result.invalidAddress) return [[address, result.invalidAddress]];
    if (result.denied) {
      const hint = extension ? label("请允许扩展访问 API 域名", "Allow the extension to access this API host") : userscriptAccessHint(label);
      return [[address, valid], [access, hint]];
    }
    const errors = {
      401: label("密钥验证失败", "Authentication failed"), 403: label("无访问权限", "Access denied"),
      404: label("路径或模型不存在", "Path or model not found"), 429: label("触发限流", "Rate limited"),
      network: label("检查网络与域名授权", "Check network and host permissions"),
      permission: userscriptAccessHint(label),
      response: label("返回格式异常或为空", "Empty or incompatible response"),
      timeout: label("请求超时", "Timed out"), key: label("请重新填写密钥", "Re-enter key"),
    };
    function describe(item) {
      if (!item) return label("填写模型名后可测试", "Enter a model ID to test");
      let text = item.count ? label(`${item.count} 个模型`, `${item.count} models`) : label("调用成功", "Success");
      if (!item.ok) {
        const code = /^\d{3}$/.test(item.reason) ? `HTTP ${item.reason} ` : "";
        text = code + (errors[item.reason] || label("服务异常", "Service error"));
      }
      return `${text} · ${item.ms} ms`;
    }
    const { list, model } = result;
    let key = label("未填写", "Omitted");
    if (result.hasKey) {
      key = model?.ok ? label("携带密钥的模型调用成功", "Model request with key succeeded") : label("待验证", "Unverified");
      if ((model || list).reason === "401") key = label("密钥验证失败", "Authentication failed");
    }
    return [
      [address, valid],
      [access, result.authorized ? label("已获授权或收到响应", "Allowed or response received") : label("待验证，请检查脚本管理器授权", "Check userscript manager permissions")],
      ["API Key", key], [label("模型列表", "Model list"), describe(list)], [label("当前模型", "Selected model"), describe(model)],
    ];
  }

  const englishProviders = { edge: "Microsoft Edge", local: "On-device translation", hunyuan: "Hunyuan · SiliconFlow", custom: "Custom LLM" };
  const englishCategories = { adult: "Adult spam", marketing: "Advertising", fraud: "Crypto promotions and scams", bot: "Bot replies", engagement: "Engagement bait", generated: "Mass-generated low-quality posts" };
  const languageNames = new Intl.DisplayNames(["en"], { type: "language" });
  const englishLanguages = Object.fromEntries(Object.keys(languages).map(key => [key, languageNames.of(key)]));

  async function openSettings(page = "ai", panel = null) {
    if (!extension && !panel && !document.dispatchEvent(new CustomEvent("xink-open-service", { detail: page, cancelable: true }))) return;
    const params = new URLSearchParams(location.search);
    const english = optionsPage ? params.get("lang") === "en" : (panel?.lang || document.documentElement.dataset.xinkLang) === "en";
    const theme = optionsPage ? params.get("theme") : panel?.dataset.theme || document.documentElement.dataset.xinkTheme;
    const label = (zh, en) => english ? en : zh;
    if (optionsPage) {
      const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dim" : "light";
      document.documentElement.dataset.theme = ["light", "dim", "black"].includes(theme) ? theme : system;
      document.documentElement.lang = label("zh-CN", "en");
      document.title = label("AI 与翻译 · Xink", "AI & translation · Xink");
    }
    if (extension && !optionsPage) {
      const opened = await chrome.runtime.sendMessage({ type: "x2img-translation-settings", page, lang: label("zh", "en"), theme }).catch(() => false);
      if (!opened) notify(label("打开 AI 设置失败，请刷新页面后重试", "Reload the page and try opening AI settings again."));
      return;
    }
    let saved;
    try { saved = await service.load(); }
    catch {
      const message = label("读取或加密设置失败，请检查浏览器存储权限后重试", "Unable to load settings. Check storage permissions and try again.");
      if (optionsPage) {
        const error = document.createElement("p");
        error.setAttribute("role", "alert");
        error.textContent = message;
        document.body.append(error);
      } else if (panel) panel.querySelector("output").textContent = message;
      else notify(message);
      return;
    }
    if (panel && !panel.isConnected) return;
    settingsHost?.remove();
    const host = document.createElement("div");
    settingsHost = host;
    host.dataset.x2imgAiSettings = "1";
    host.addEventListener("keydown", (event) => event.stopPropagation());
    if (panel) host.dataset.inline = "1";
    else if (!optionsPage) host.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(15,20,25,.35)";
    const root = host.attachShadow({ mode: optionsPage ? "open" : "closed" });
    const taskNames = { summary: label("贴文总结", "Summaries"), translation: label("翻译", "Translation"), filter: label("智能过滤", "Smart filtering") };
    root.innerHTML = `
      <style>
        :host{display:block;font:15px/1.5 TwitterChirp,-apple-system,"PingFang SC",sans-serif;color-scheme:inherit;
          --bg:var(--paper,Canvas);--fg:var(--ink,CanvasText)}
        *{box-sizing:border-box}
        [hidden]{display:none!important}
        form{margin:4dvh auto 0;width:min(660px,100%);padding:0 24px;max-height:92dvh;overflow:auto;border-radius:16px;overflow-wrap:anywhere;scroll-padding-block:70px}
        form,header,footer,input:not([type=checkbox]),select,textarea,#model-options{background:var(--bg);color:var(--fg)}
        :host([data-inline]) form{margin:0;width:100%;padding:0;max-height:none;overflow:visible}
        :host([data-inline]) header,:host([data-inline]) nav{display:none}
        header,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
        header,footer{position:sticky;top:0;padding:8px 0;z-index:1}
        header{justify-content:flex-start}
        footer{top:auto;bottom:0;border-top:1px solid var(--line);padding-block:12px}
        h2{font-size:20px;margin:0}h3{font-size:17px;margin:0}
        label{display:block;font-weight:600;margin:12px 0 0}
        label.row{min-height:46px;cursor:pointer;font-weight:400;margin:0}
        section{padding:16px 0;border-top:1px solid var(--line)}
        section:first-of-type,section[data-has-provider]{border-top:none}
        .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        input,select,textarea,button{font:inherit;accent-color:var(--blue)}
        input:not([type=checkbox]),select,textarea{margin-top:6px;width:100%;min-width:0;min-height:44px;padding:9px 12px;border:1px solid var(--edge);border-radius:10px;font-weight:400}
        textarea{resize:vertical;min-height:150px}
        select,button{cursor:pointer}
        button{border:0;font-weight:650;background:transparent;color:var(--blue);min-height:44px;padding:6px 0}
        section button:enabled:hover{text-decoration:underline}
        button[type=submit]{color:var(--bg);background:var(--fg);padding:9px 22px;border-radius:24px;white-space:nowrap}
        button[type=submit]:enabled:hover{opacity:.86;text-decoration:none}
        header button{color:inherit;display:grid;place-items:center;min-width:44px;border-radius:50%;margin-left:-10px}
        header button:hover{background:var(--hover)}
        button[data-test],button[data-models],button[data-clear]{font-size:14px;flex:none}
        .credential,.model-label{margin-top:6px}
        .credential label,.model-label label,#model,#customKey{margin:0}
        .picker{position:relative}
        #model-options{position:absolute;top:calc(100% + 4px);width:100%;max-height:min(210px,30vh);overflow:auto;overflow-anchor:none;overscroll-behavior:contain;border:1px solid var(--edge);border-radius:10px;box-shadow:0 6px 18px #0002;z-index:2}
        #model-options[data-above]{top:auto;bottom:calc(100% + 4px)}
        [role=option]{min-height:44px;padding:11px 12px;cursor:pointer;overflow-wrap:anywhere;font-size:14px}
        [role=option]:hover{background:var(--hover)}[role=option][aria-selected=true]{background:#1d9bf020;color:var(--blue);font-weight:600}
        #model-status:empty{display:none}
        button:disabled{opacity:.55;cursor:wait}
        p,output{margin:6px 0 0;font-size:14px;color:var(--muted);overflow-wrap:anywhere}output{margin:0}
        ::placeholder{color:var(--muted);opacity:1}
        a{color:var(--blue)}:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
        nav{display:flex;gap:18px;border-bottom:1px solid var(--line)}
        nav button{padding:10px 0;border-bottom:3px solid transparent;color:var(--muted)}
        nav button[aria-pressed=true]{border-color:#1d9bf0;color:var(--blue)}
        input[type=checkbox]{flex:none;appearance:none;width:38px;height:22px;border:0;margin:0;padding:3px;border-radius:16px;background:#788895;cursor:pointer}
        input[type=checkbox]::before{content:'';display:block;width:16px;height:16px;border-radius:50%;background:white}
        input:checked{background:#1d9bf0}input:checked::before{transform:translateX(16px)}
        input:disabled{opacity:.5}
        .profile select,.route select{min-width:0;flex:1;margin:0}.route select{max-width:65%}
        .profile{margin-top:8px;gap:8px}.profile button,[data-reset-prompt]{padding:8px 4px}
        [data-recent],.diagnose{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center;font-size:14px}
        [data-recent]:empty{display:none}[data-recent] button{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
        [data-recent] button,.diagnose button{padding:6px 12px;background:#1d9bf014;border-radius:24px}
        [data-report]:not(:empty){margin-top:10px;display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:14px;padding:12px;background:var(--hover);border-radius:12px;overflow-wrap:anywhere}
        details{margin-top:8px}summary{cursor:pointer;font-weight:650;min-height:44px;padding-block:10px}summary:hover{color:var(--blue)}
        @media(max-width:520px){.pair{grid-template-columns:1fr;gap:0}form{padding:0 16px;margin:0;max-height:100dvh;border-radius:0}h2{font-size:18px}}
        @media(forced-colors:active){input[type=checkbox]{appearance:auto}input[type=checkbox]::before{display:none}}
      </style>
      <form autocomplete="off">
        <header><button type="button" aria-label="${label("关闭", "Close")}">${dialogUI.closeIcon}</button><h2>Xink · ${label("AI 与翻译", "AI & translation")}</h2></header>
        <nav><button type="button" data-mode="ai">${label("AI 助手", "AI assistant")}</button><button type="button" data-mode="translate">${label("翻译设置", "Translation")}</button></nav>
        <section data-group="ai">
          <div class="row"><h3>${label("自定义 LLM", "Custom LLM")}</h3><button type="button" data-test>${label("测试连接", "Test connection")}</button></div>
          <div class="row profile">
            <select name="profile" aria-label="${label("当前配置", "Current profile")}"></select>
            <button type="button" data-add>${label("新增", "Add")}</button>
            <button type="button" data-remove>${label("删除", "Delete")}</button>
          </div>
          <label>${label("配置名称", "Profile name")}<input type="text" name="profileName" maxlength="60"></label>
          <label>${label("API 地址", "API endpoint")}<input type="text" name="endpoint" spellcheck="false" placeholder="https://api.example.com/v1"></label>
          <div class="row credential"><label for="customKey">${label("API Key（可选）", "API key (optional)")}</label><button type="button" data-clear="customKey" hidden>${label("清除密钥", "Clear key")}</button></div>
          <input id="customKey" type="password" name="customKey" autocomplete="new-password">
          <div class="row model-label"><label for="model">${label("模型名", "Model")}</label><button type="button" data-models>${label("拉取模型列表", "Fetch models")}</button></div>
          <div class="picker">
            <input type="text" name="model" id="model" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="model-options" spellcheck="false" placeholder="${label("搜索或输入模型 ID", "Search or enter a model ID")}">
            <div id="model-options" role="listbox" aria-label="${label("可用模型", "Available models")}" hidden></div>
          </div>
          <p id="model-status" role="status"></p>
          <div data-recent></div>
          <details><summary>${label("自定义模型列表路径", "Custom model list path")}</summary>
          <label>${label("同域路径（留空自动识别）", "Same-host path (blank for auto)") }<input name="modelsPath" placeholder="/v1/models" spellcheck="false"></label></details>
          <div class="diagnose"><button type="button" data-diagnose>${label("连接诊断", "Diagnose")}</button>
          <button type="button" data-copy-report hidden>${label("复制脱敏报告", "Copy redacted report")}</button></div>
          <div data-report role="status"></div>
          <p>${label("支持 OpenAI Chat Completions 兼容接口。诊断会拉取列表，填写模型名后还会发送一次简短测试，可能计费。", "Supports Chat Completions. Diagnostics fetch the model list and, if a model is set, send one short test that may incur charges.")}</p>
        </section>
        <section data-group="ai">
          <h3>${label("模型分配", "Model assignments")}</h3>
          ${Object.entries(taskNames).map(([task, title]) => `<label class="row route">${title}<select name="route-${task}"></select></label>`).join("")}
          <p>${label("翻译分配仅在翻译源为自定义 LLM 时生效。", "Translation assignments apply to the custom LLM provider.")}</p>
          <label class="row">${label("缓存本页总结和译文", "Cache summaries and translations on this page")}<input type="checkbox" name="cacheEnabled"></label>
          <details><summary>${label("系统提示词", "System prompts")}</summary>
            ${Object.entries(taskNames).map(([task, title]) => `<div class="row"><label for="prompt-${task}">${title}</label><button type="button" data-reset-prompt="${task}">${label("恢复默认", "Reset")}</button></div><textarea id="prompt-${task}" name="prompt-${task}" maxlength="8000"></textarea>`).join("")}
          </details>
        </section>
        <section data-group="ai">
          <h3>${label("贴文总结", "Post summaries")}</h3>
          <label class="row">${label("显示 AI 总结和回复按钮", "Show AI summary and reply buttons")}<input type="checkbox" name="summaryEnabled"></label>
          <label class="row">${label("默认总结模式", "Default summary format")}<select name="summaryMode"></select></label>
          <div class="pair">
            <label>${label("总结语言", "Summary language")}<select name="summaryTarget"></select></label>
            <label>${label("长文阈值", "Long post threshold")}<input type="number" min="1" step="1" required name="threshold"></label>
          </div>
          <p>${label("超过阈值直接总结，短文先确认。一个汉字计 2，英文字母计 1。", "Short posts require confirmation. Chinese characters count as 2, English letters as 1.")}</p>
          <p>${label("点击「AI 回复」会将原帖正文、语气和语言发给总结模型生成草稿，可能计费。由你确认后填入回复框并发布。追问会发送原帖、问题和最近三轮问答。", "Draft AI reply sends the post, tone and language to the summary model. Charges may apply. Review the draft before inserting and posting it. Questions include the post and up to three recent exchanges.")}</p>
        </section>
        <section data-group="ai">
          <h3>${label("模型用量", "Model usage")}</h3>
          <p>${label("本机累计自定义模型与混元请求。失败或取消也可能计费。缺失次数含失败和取消，费用以服务商账单为准。", "Local custom and Hunyuan requests. Failed and cancelled requests may be billed and count toward missing usage. Check provider invoices.")}</p>
          <p>${label("任务 · 发送 / 成功 / 失败 / 取消", "Task · Sent / Success / Failed / Cancelled")}</p>
          <div data-model-usage role="status" style="white-space:pre-line;font-variant-numeric:tabular-nums;line-height:1.85"></div>
          <button type="button" data-refresh-totals>${label("刷新统计", "Refresh")}</button>
          <button type="button" data-clear-totals>${label("清除统计", "Clear usage")}</button>
        </section>
        <section data-group="ai">
          <h3>${label("智能过滤", "Smart filtering")}</h3>
          <label class="row">${label("AI 复核疑似贴文", "Review suspected spam with AI")}<input type="checkbox" name="filterEnabled"></label>
          <p>${label("开启后，可见的疑似贴文会向自定义模型发送脱敏正文片段，每批最多 5 条，可能产生费用。", "Sends redacted excerpts of up to 5 visible posts per request to your model. Charges may apply.")}</p>
          <p data-usage></p>
          <div data-rules>
            ${Object.entries(label(service.categories, englishCategories)).map(([key, name]) => `<label class="row">${name}<input type="checkbox" name="category" value="${key}"></label>`).join("")}
            <label>${label("自定义复核规则", "Custom review rule")}<input type="text" name="filterRule" maxlength="300" placeholder="${label("例如：交易群推广，保留风险提示", "Block trading group ads, keep risk warnings")}"></label>
            <label>${label("每日请求上限", "Daily request limit")}<input type="number" name="filterLimit" min="1" max="500" step="1" required></label>
          </div>
        </section>
        <section data-group="translate" data-has-provider>
        <h3>${label("翻译服务", "Translation service")}</h3>
        <label>${label("发帖与默认翻译源", "Post and default provider")}<select name="provider"></select></label>
        <p data-note></p>
        <div class="pair">
          <label>${label("回复翻译源", "Reply provider")}<select name="replyProvider"></select></label>
          <label>${label("阅读与图卡翻译源", "Reading and cards")}<select name="readingProvider"></select></label>
        </div>
        <div data-hunyuan>
          <div class="row credential"><label for="hunyuanKey">${label("硅基流动 API Key", "SiliconFlow API key")}</label><button type="button" data-clear="hunyuanKey" hidden>${label("清除密钥", "Clear key")}</button></div>
          <input id="hunyuanKey" type="password" name="hunyuanKey" autocomplete="new-password">
          <p><a href="https://cloud.siliconflow.cn/account/ak" target="_blank" rel="noreferrer">${label("获取密钥", "Get key")}</a> · <a href="https://www.siliconflow.cn/pricing" target="_blank" rel="noreferrer">${label("查看价格", "Pricing")}</a></p>
        </div>
        </section>
        <section data-group="translate">
          <h3>${label("阅读翻译", "Reading")}</h3>
          <label class="row">${label("显示单帖翻译按钮", "Show post translation button")}<input type="checkbox" name="manualTranslation"></label>
          <label class="row">${label("选中文字后显示翻译按钮", "Show translate on selection")}<input type="checkbox" name="selectionTranslation"></label>
          <label class="row">${label("自动翻译可见贴文", "Auto-translate visible posts")}<input type="checkbox" name="readingEnabled"></label>
          <div class="pair">
            <label>${label("阅读语言", "Reading language")}<select name="readingTarget"></select></label>
            <label>${label("显示方式", "Display")}<select name="readingMode"><option value="both">${label("双语", "Bilingual")}</option><option value="translated">${label("仅译文", "Translation only")}</option></select></label>
          </div>
          <p data-reading-note></p>
          <div data-authors><label>${label("作者翻译偏好", "Author preferences")}<select></select></label>
            <button type="button">${label("移除所选", "Remove selected")}</button>
            <button type="button" data-remove-all>${label("全部移除", "Remove all")}</button></div>
          <label class="row">${label("长文分段对照", "Pair original and translated paragraphs")}<input type="checkbox" name="paragraphMode"></label>
          <p>${label("在贴文漏斗中设置作者偏好。分段模式按段翻译，可能增加请求次数。", "Set author preferences from the post menu. Paragraph mode may make multiple requests.")}</p>
          <div class="row"><label>${label("本机译文缓存", "Persistent translations")}<select name="cacheDays"></select></label>
            <button type="button" data-clear-disk>${label("清空译文缓存", "Clear translations")}</button></div>
          <p>${label("仅保存阅读译文，扩展最多 30 MiB，脚本最多 4 MiB。隐私窗口或无法确认隐私状态时停用。", "Post translations only. Up to 30 MiB in the extension or 4 MiB in the userscript. Disabled in private or unidentified sessions.")}</p>
          <h3>${label("备用翻译服务", "Translation fallback")}</h3>
          <div class="pair">
            <label>${label("首选备用", "First fallback")}<select name="fallback1"></select></label>
            <label>${label("第二备用", "Second fallback")}<select name="fallback2"></select></label>
          </div>
          <label class="row">${label("允许本地翻译失败后转发到云端", "Allow cloud fallback for on-device translation")}<input type="checkbox" name="allowLocalFallback"></label>
          <p>${label("超时、限流或服务故障时，草稿、阅读、图卡及划词内容会依次交给指定服务，可能额外计费。带原帖的回复、改写和回译除外。", "On timeouts, rate limits or outages, selected providers may receive drafts, posts, cards and selections and charge extra. Excludes contextual replies, rewrites and back-translations.")}</p>
        </section>
        <section data-group="translate">
          <h3>${label("翻译术语表", "Translation glossary")}</h3>
          <label>${label("适用语言", "Target language")}<select name="scope"></select></label>
          <label>${label("每行一组，原词 = 译词", "One per line, source = translation")}<textarea name="glossary" maxlength="8000" placeholder="Xink = Xink&#10;AI agent = 智能体"></textarea></label>
          <p>${label("区分大小写，优先匹配长词。同一原词优先采用目标语言的译词。阅读、图卡与草稿翻译共用。", "Case-sensitive, longest match first. Language-specific terms override shared terms for posts, cards and drafts.")}</p>
          <div class="row"><button type="button" data-terms-import>${label("导入术语表", "Import glossaries")}</button>
          <input type="file" hidden accept=".json" data-terms-file><button type="button" data-terms-export>${label("导出全部术语", "Export glossaries")}</button></div>
        </section>
        <section data-group="translate">
        <h3>${label("发帖翻译", "Drafts")}</h3>
        <label class="row">${label("在发帖工具栏显示翻译", "Show translate button in composer")}<input type="checkbox" name="enabled"></label>
        <div class="pair">
          <label>${label("发帖目标语言", "Post language")}<select name="target"></select></label>
          <label>${label("回复目标语言", "Reply language")}<select name="replyTarget"></select></label>
        </div>
        <label class="row">${label("回复时跟随原帖语言", "Match the original post’s language")}<input type="checkbox" name="smartReply"></label>
        <label>${label("双向翻译 · 第二语言", "Two-way translation · second language")}<select name="reverseTarget"></select></label>
        <p>${label("优先跟随原帖。输入与目标语言相同时，可自动译成第二语言。识别不准时用工具栏箭头手选。", "Replies follow the post first. Drafts already in the target language can switch to the second language. Use the toolbar to override.")}</p>
        <label>${label("翻译风格", "Translation style")}<select name="draftStyle"></select></label>
        <p>${label("风格、润色与缩短仅适用于自定义模型。润色或缩短每次可能产生额外费用。", "Style, polish and shorten require a custom model. Each rewrite may incur charges.")}</p>
        <label class="row">${label("翻译回复时参考原帖", "Include reply context")}<input type="checkbox" name="replyContext"></label>
        <p>${label("开启后，手动和自动翻译回复时会将原帖正文前 1,200 个字符一并发送给自定义模型。原帖可能误导模型，请核对预览后再填入。", "Includes up to 1,200 characters from the parent post with manual and automatic replies sent to your custom model. The post can mislead the model. Review the preview before applying.")}</p>
        <label class="row">${label("预览时自动回译", "Back-translate in preview")}<input type="checkbox" name="backTranslate"></label>
        <label>${label("回译语言", "Back-translation language")}<select name="backTarget"></select></label>
        <p>${label("开启后先预览，再确认填入。会把译文交给同一服务再翻译一次，可能额外计费。", "Preview before filling. The same service translates the result again and may charge for this request.")}</p>
        <label class="row">${label("自动翻译草稿", "Auto-translate drafts")}<input type="checkbox" name="autoTranslate" aria-describedby="auto-note"></label>
        <p id="auto-note"></p>
        </section>
        <footer><output role="status"></output><button type="submit">${label("保存", "Save")}</button></footer>
      </form>`;
    const form = root.querySelector("form");
    async function showTotals(change) {
      const output = form.querySelector("[data-model-usage]");
      try {
        const totals = await service.modelUsage(change);
        const names = label(service.usageTasks, { summary: "Summaries & replies", translation: "Translation", filter: "Filter", image: "Image", thread: "Thread" });
        let tokens = 0, missing = 0;
        const rows = Object.entries(names).map(([task, title]) => {
          const { success = 0, failed = 0, cancelled = 0 } = totals[task] || {};
          tokens += totals[task]?.tokens || 0;
          missing += totals[task]?.missing || 0;
          return `${title}　${success + failed + cancelled} / ${success} / ${failed} / ${cancelled}`;
        });
        rows.push(label(`已返回 ${tokens} tokens · ${missing} 次未返回用量`, `${tokens} tokens reported · ${missing} missing`));
        output.textContent = rows.join("\n");
      } catch { output.textContent = label("读取用量失败", "Usage unavailable"); }
    }
    form.querySelector("[data-refresh-totals]").onclick = () => showTotals();
    form.querySelector("[data-clear-totals]").onclick = event => {
      if (event.isTrusted && confirm(label("清除本机用量统计？智能过滤每日额度会继续累计。", "Clear local usage? Daily filtering limits still apply."))) showTotals("clear");
    };
    showTotals();
    const fields = form.elements;
    const output = form.querySelector("output");
    let dirty = false;
    function switchGroup(group) {
      for (const section of form.querySelectorAll("[data-group]")) section.hidden = section.dataset.group !== group;
      for (const tab of form.querySelectorAll("[data-mode]")) tab.setAttribute("aria-pressed", String(tab.dataset.mode === group));
      form.scrollTop = 0;
    }
    for (const tab of form.querySelectorAll("[data-mode]")) tab.onclick = () => switchGroup(tab.dataset.mode);
    form.addEventListener("invalid", (event) => {
      const section = event.target.closest("[data-group]");
      if (!section?.hidden) return;
      if (panel) panel.querySelector(`[data-tab="${section.dataset.group}"]`).click();
      else switchGroup(section.dataset.group);
    }, true);
    if (panel) {
      const mount = () => {
        const group = panel.dataset.current;
        if (group !== "ai" && group !== "translate") return;
        panel.querySelector(`[data-service="${group}"]`).append(host);
        switchGroup(group);
      };
      panel.addEventListener("xink-settings-page", mount);
      panel.addEventListener("xink-before-close", event => {
        if (dirty && !confirm(label("AI 或翻译设置尚未保存，放弃修改？", "Discard unsaved AI or translation changes?"))) event.preventDefault();
      });
      panel.addEventListener("close", () => {
        testing?.abort();
        cancelLoading();
        if (settingsHost === host) settingsHost = null;
      }, { once: true });
      mount();
    } else switchGroup(page === "translate" ? "translate" : "ai");
    const notes = english ? {
      edge: "Microsoft provides this keyless service and may limit requests or change its API.",
      local: "Translation runs on your device and may require a language download.",
      hunyuan: "Uses tencent/Hunyuan-MT-7B at SiliconFlow’s current rates.",
      custom: "Uses the model configured in AI assistant.",
    } : {
      edge: "免密钥。由 Microsoft 提供翻译，Edge 内部接口可能限流或调整。",
      local: "在设备上翻译，首次使用可能需要下载语言包。",
      hunyuan: "由硅基流动的 tencent/Hunyuan-MT-7B 翻译。费用以平台当前价格为准。",
      custom: "使用「AI 助手」里配置的自定义模型。",
    };
    addChoices(fields.provider, label(providers, englishProviders), saved.provider);
    const choices = label(languages, englishLanguages);
    addChoices(fields.target, choices, saved.target);
    const inherit = label("跟随默认", "Use default");
    for (const key of ["replyProvider", "readingProvider"]) {
      addChoices(fields[key], { "": inherit, ...label(providers, englishProviders) }, saved[key]);
    }
    addChoices(fields.replyTarget, { "": inherit, ...choices }, saved.replyTarget);
    addChoices(fields.reverseTarget, { "": label("关闭", "Off"), ...choices }, saved.reverseTarget);
    addChoices(fields.backTarget, choices, saved.backTarget);
    addChoices(fields.draftStyle, label(
      { default: "默认", literal: "原文直译", casual: "自然口语", native: "母语表达", formal: "正式表达" },
      { default: "Default", literal: "Literal", casual: "Conversational", native: "Idiomatic", formal: "Formal" }
    ), saved.draftStyle);
    for (const key of ["smartReply", "replyContext", "backTranslate"]) fields[key].checked = saved[key] === true;
    addChoices(fields.readingTarget, choices, saved.readingTarget);
    fields.paragraphMode.checked = saved.paragraphMode === true;
    fields.allowLocalFallback.checked = saved.allowLocalFallback === true;
    const authors = { ...saved.readingAuthors };
    const authorList = form.querySelector("[data-authors]");
    const renderAuthors = () => {
      const names = Object.keys(authors).sort();
      authorList.hidden = !names.length;
      const select = authorList.querySelector("select");
      select.replaceChildren();
      for (const name of names) select.add(new Option(`@${name}`, name));
    };
    renderAuthors();
    authorList.onclick = event => {
      if (!event.isTrusted || !event.target.matches("button")) return;
      if (event.target.hasAttribute("data-remove-all")) {
        if (!confirm(label("移除所有作者翻译偏好？保存后生效。", "Remove all author preferences when you save?"))) return;
        for (const name of Object.keys(authors)) delete authors[name];
      } else delete authors[authorList.querySelector("select").value];
      renderAuthors();
      form.dispatchEvent(new Event("input"));
    };
    const off = label("关闭", "Off");
    addChoices(fields.cacheDays, { 0: off, 1: label("1 天", "1 day"), 7: label("7 天", "7 days"), 30: label("30 天", "30 days") }, saved.cacheDays || 0);
    for (const [index, field] of [fields.fallback1, fields.fallback2].entries()) {
      addChoices(field, { "": off, ...label(providers, englishProviders) }, saved.fallbackProviders?.[index] || "");
    }
    form.querySelector("[data-clear-disk]").onclick = async event => {
      if (!event.isTrusted) return;
      const cleared = await service.diskCache({ action: "clear" }).catch(() => false);
      output.textContent = cleared ? label("已清空本机译文缓存", "Persistent translations cleared") : label("缓存不可用", "Cache unavailable");
    };
    fields.manualTranslation.checked = saved.manualTranslation !== false;
    fields.selectionTranslation.checked = saved.selectionTranslation !== false;
    let dictionaries = { ...saved.glossaries, all: saved.glossary || "" };
    let scope = "all";
    addChoices(fields.scope, { all: label("所有语言", "All languages"), ...choices }, scope);
    fields.glossary.value = dictionaries.all;
    fields.scope.onchange = () => {
      scope = fields.scope.value;
      fields.glossary.value = dictionaries[scope] || "";
    };
    fields.glossary.oninput = () => { dictionaries[scope] = fields.glossary.value; };
    function collectTerms() {
      const { all, ...glossaries } = dictionaries;
      service.parseGlossary(all);
      service.validateGlossaries(glossaries);
      return { glossary: all, glossaries };
    }
    const termsFile = form.querySelector("[data-terms-file]");
    form.querySelector("[data-terms-import]").onclick = () => termsFile.click();
    termsFile.onchange = async () => {
      const file = termsFile.files[0];
      if (!file) return;
      termsFile.value = "";
      try {
        if (file.size > 600000) throw new Error("术语文件过大");
        const data = JSON.parse(await file.text());
        service.parseGlossary(data.glossary);
        service.validateGlossaries(data.glossaries);
        if (!confirm(label("替换全部术语表？点保存后生效。", "Replace all glossaries? Save to apply."))) return;
        dictionaries = { ...data.glossaries, all: data.glossary };
        fields.scope.onchange();
        fields.glossary.dispatchEvent(new Event("input", { bubbles: true }));
        dirty = true;
        output.textContent = label("已导入，请保存", "Imported. Save to apply.");
      } catch (err) { output.textContent = err.message; }
    };
    form.querySelector("[data-terms-export]").onclick = () => {
      try {
        const link = document.createElement("a");
        link.download = "xink-glossaries.json";
        link.href = URL.createObjectURL(new Blob([JSON.stringify(collectTerms(), null, 2)], { type: "application/json" }));
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      } catch (err) { output.textContent = err.message; }
    };
    fields.readingEnabled.checked = saved.readingEnabled === true;
    fields.readingMode.value = saved.bilingual === false ? "translated" : "both";
    addChoices(fields.summaryTarget, choices, saved.summaryTarget);
    addChoices(fields.summaryMode, label(service.summaryModes, { sentence: "One sentence", points: "Key points", detailed: "Detailed" }), service.publicConfig(saved).summary.mode);
    fields.summaryEnabled.checked = saved.summaryEnabled;
    fields.filterEnabled.checked = saved.filterEnabled === true;
    fields.filterRule.value = saved.filterRule;
    fields.filterLimit.value = saved.filterLimit;
    for (const input of fields.category) input.checked = saved.filterCategories.includes(input.value);
    fields.filterEnabled.onchange = () => {
      form.querySelector("[data-rules]").hidden = !fields.filterEnabled.checked;
      if (!fields.filterEnabled.checked && !fields.filterLimit.validity.valid) fields.filterLimit.value = saved.filterLimit;
    };
    fields.filterEnabled.onchange();
    service.filterUsage().then(({ count }) => {
      form.querySelector("[data-usage]").textContent = label(`今日已请求 ${count} 次`, `Requests today: ${count}`);
    }).catch(() => {});
    fields.threshold.value = saved.threshold;
    fields.enabled.checked = saved.enabled;
    fields.autoTranslate.checked = saved.autoTranslate === true && saved.enabled;
    fields.cacheEnabled.checked = saved.cacheEnabled !== false;
    const tasks = Object.keys(taskNames);
    for (const task of tasks) {
      const prompt = fields[`prompt-${task}`];
      prompt.value = saved.prompts?.[task] || service.promptDefaults[task];
      form.querySelector(`[data-reset-prompt="${task}"]`).onclick = () => {
        prompt.value = service.promptDefaults[task];
        prompt.dispatchEvent(new Event("input", { bubbles: true }));
      };
    }
    let profiles = service.profilesFor(saved);
    let current = profiles[0];
    const routes = Object.fromEntries(tasks.map(task => [task, saved.profiles ? saved.routes?.[task] : current.id]));
    function updateChoices() {
      const choices = Object.fromEntries(profiles.map(p => [p.id, p.name || p.model || label("未命名", "Untitled")]));
      fields.profile.replaceChildren();
      addChoices(fields.profile, choices, current.id);
      for (const task of tasks) {
        const select = fields[`route-${task}`];
        select.replaceChildren();
        addChoices(select, choices, routes[task]);
        if (select.selectedIndex === -1) {
          const missing = new Option(label("请重新选择配置", "Select a profile"), "", true, true);
          missing.disabled = true;
          select.add(missing, 0);
        }
        select.onchange = () => { routes[task] = select.value; };
      }
      form.querySelector("[data-remove]").disabled = profiles.length === 1;
    }
    function showCredential(name, value) {
      fields[name].value = typeof value === "string" ? value : "";
      fields[name].placeholder = value && typeof value !== "string" ? label("已加密保存，输入新密钥可替换", "Encrypted. Enter a new key to replace it.") : "";
      form.querySelector(`[data-clear="${name}"]`).hidden = !value;
    }
    let presetKey = saved.hunyuanKey;
    showCredential("hunyuanKey", presetKey);
    for (const button of form.querySelectorAll("[data-clear]")) {
      const name = button.dataset.clear;
      button.onclick = () => {
        if (name === "customKey") current.customKey = "";
        else presetKey = "";
        showCredential(name, "");
        fields[name].dispatchEvent(new Event("input", { bubbles: true }));
        fields[name].focus();
      };
    }
    let keyEndpoint = "";
    function clearStaleKey() {
      if (!keyEndpoint || fields.endpoint.value.trim() === keyEndpoint) return false;
      current.customKey = "";
      keyEndpoint = "";
      showCredential("customKey", "");
      return true;
    }
    function readProfile() {
      const endpoint = fields.endpoint.value.trim();
      if (clearStaleKey()) throw new Error(label("地址已变化，请重新填写密钥", "Endpoint changed. Re-enter the API key."));
      if (fields.customKey.value.trim()) keyEndpoint = endpoint;
      const stored = typeof current.customKey === "object" && endpoint === current.endpoint ? current.customKey : "";
      return { id: current.id, name: fields.profileName.value.trim(), endpoint, modelsPath: fields.modelsPath.value.trim(),
        model: fields.model.value.trim(), customKey: fields.customKey.value.trim() || stored };
    }
    const cancelLoading = setupModelPicker(form, readProfile, label);
    const recent = form.querySelector("[data-recent]");
    const report = form.querySelector("[data-report]");
    const copyReport = form.querySelector("[data-copy-report]");
    const diagnose = form.querySelector("[data-diagnose]");
    let testing;
    function resetReport() {
      testing?.abort();
      report.replaceChildren();
      copyReport.hidden = true;
      copyReport.onclick = null;
    }
    function selectProfile(profile) {
      resetReport();
      cancelLoading();
      current = profile;
      fields.profileName.value = profile.name;
      fields.endpoint.value = profile.endpoint;
      fields.modelsPath.value = profile.modelsPath || "";
      fields.modelsPath.closest("details").open = Boolean(profile.modelsPath);
      fields.model.value = profile.model;
      recent.replaceChildren();
      for (const id of profile.recent || []) {
        if (!recent.childNodes.length) recent.append(label("最近使用", "Recent"));
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = button.title = id;
        button.onclick = () => {
          fields.model.value = id;
          fields.model.dispatchEvent(new Event("change", { bubbles: true }));
        };
        recent.append(button);
      }
      keyEndpoint = profile.customKey ? profile.endpoint : "";
      showCredential("customKey", profile.customKey);
      updateChoices();
    }
    selectProfile(current);
    fields.customKey.addEventListener("input", () => {
      keyEndpoint = fields.customKey.value.trim() ? fields.endpoint.value.trim() : current.customKey ? current.endpoint : "";
    });
    fields.endpoint.addEventListener("input", () => {
      recent.replaceChildren();
      current.recent = [];
      clearStaleKey();
    });
    fields.profileName.oninput = () => {
      current.name = fields.profileName.value.trim();
      updateChoices();
    };
    function captureProfile() {
      try {
        Object.assign(current, readProfile());
        return true;
      } catch (error) {
        fields.profile.value = current.id;
        output.textContent = error.message;
        return false;
      }
    }
    fields.profile.onchange = () => {
      if (!captureProfile()) return;
      selectProfile(profiles.find(p => p.id === fields.profile.value));
    };
    form.querySelector("[data-add]").onclick = () => {
      if (!captureProfile()) return;
      const profile = { id: crypto.randomUUID(), name: label(`配置 ${profiles.length + 1}`, `Profile ${profiles.length + 1}`), model: "", endpoint: "", customKey: "" };
      profiles.push(profile);
      selectProfile(profile);
      fields.profileName.select();
      form.dispatchEvent(new Event("input"));
    };
    form.querySelector("[data-remove]").onclick = () => {
      if (Object.values(routes).includes(current.id)) {
        output.textContent = label("此配置正在使用，请先重新分配模型", "Reassign this profile before deleting it.");
        return;
      }
      profiles = profiles.filter(p => p !== current);
      selectProfile(profiles[0]);
      form.dispatchEvent(new Event("input"));
    };
    const update = () => {
      const provider = fields.provider.value;
      form.querySelector("[data-note]").textContent = notes[provider];
      const reader = fields.readingProvider.value || provider;
      const reply = fields.replyProvider.value || provider;
      const model = value => value === "custom";
      fields.draftStyle.disabled = !model(provider) && !model(reply);
      fields.replyContext.disabled = !model(reply);
      fields.backTarget.disabled = !fields.backTranslate.checked;
      form.querySelector("[data-reading-note]").textContent = reader === "local" ? label("在本机翻译。", "Runs on this device.") : label("开启后，可见的外语贴文正文将发送到所选翻译服务，可能产生费用。", "Sends visible foreign-language posts to the selected service. Charges may apply.");
      form.querySelector("[data-hunyuan]").hidden = ![provider, reader, reply, fields.fallback1.value, fields.fallback2.value].includes("hunyuan") &&
        !Object.values(saved.readingAuthors || {}).some(rule => rule.provider === "hunyuan");
      fields.autoTranslate.disabled = !fields.enabled.checked;
      if (fields.autoTranslate.disabled) fields.autoTranslate.checked = false;
      form.querySelector("#auto-note").textContent = provider === "local" && reply === "local"
        ? label("开启后，停笔 1 秒在本机翻译并预览。", "Preview on-device translations after a one-second pause.")
        : label("开启后，每次停笔 1 秒会将当前草稿发给所选服务并预览译文，可能产生费用。", "Sends your draft to the selected service after each one-second pause. Charges may apply.");
    };
    update();
    for (const key of ["provider", "readingProvider", "replyProvider", "backTranslate", "fallback1", "fallback2"]) fields[key].onchange = update;
    fields.enabled.onchange = update;
    function readSettings() {
      const next = { enabled: fields.enabled.checked, summaryEnabled: fields.summaryEnabled.checked, threshold: fields.threshold.valueAsNumber };
      next.autoTranslate = fields.enabled.checked && fields.autoTranslate.checked;
      next.readingEnabled = fields.readingEnabled.checked;
      next.readingAuthors = { ...authors };
      next.paragraphMode = fields.paragraphMode.checked;
      next.cacheDays = Number(fields.cacheDays.value);
      next.fallbackProviders = [fields.fallback1.value, fields.fallback2.value].filter(Boolean);
      next.allowLocalFallback = fields.allowLocalFallback.checked && next.fallbackProviders.length > 0;
      next.manualTranslation = fields.manualTranslation.checked;
      next.selectionTranslation = fields.selectionTranslation.checked;
      Object.assign(next, collectTerms());
      next.summaryMode = fields.summaryMode.value;
      next.readingTarget = fields.readingTarget.value;
      next.bilingual = fields.readingMode.value === "both";
      next.filterEnabled = fields.filterEnabled.checked;
      next.filterLimit = fields.filterLimit.valueAsNumber;
      next.filterRule = fields.filterRule.value.trim();
      next.filterCategories = [...fields.category].filter((input) => input.checked).map((input) => input.value);
      next.smartReply = fields.smartReply.checked;
      next.replyContext = !fields.replyContext.disabled && fields.replyContext.checked;
      next.backTranslate = fields.backTranslate.checked;
      for (const key of ["provider", "target", "summaryTarget", "readingProvider", "replyProvider", "replyTarget", "draftStyle", "reverseTarget", "backTarget"]) {
        next[key] = fields[key].value.trim();
      }
      Object.assign(current, readProfile());
      next.profiles = profiles;
      next.routes = { ...routes };
      next.revision = saved.revision;
      next.cacheEnabled = fields.cacheEnabled.checked;
      next.prompts = Object.fromEntries(tasks.map(task => [task, fields[`prompt-${task}`].value.trim()]));
      next.hunyuanKey = fields.hunyuanKey.value.trim() || presetKey;
      return next;
    }
    const test = form.querySelector("[data-test]");
    const save = form.querySelector('[type="submit"]');
    test.onclick = diagnose.onclick = async (event) => {
      if (!event.isTrusted) return;
      resetReport();
      cancelLoading();
      const diagnostic = event.currentTarget === diagnose;
      const request = new AbortController();
      testing = request;
      const { signal } = request;
      test.disabled = diagnose.disabled = true;
      output.textContent = label("正在测试连接…", "Testing connection…");
      try {
        if (!diagnostic) {
          await service.testConnection(readProfile(), signal);
          if (!signal.aborted) output.textContent = label("连接成功", "Connected");
          return;
        }
        const results = await service.diagnose(readProfile(), signal);
        if (signal.aborted) return;
        const lines = diagnosisLines(results, label);
        for (const text of lines.flat()) {
          const cell = document.createElement("span");
          cell.textContent = text;
          report.append(cell);
        }
        output.textContent = label("诊断完成", "Diagnostics complete");
        copyReport.hidden = false;
        copyReport.onclick = async event => {
          if (!event.isTrusted) return;
          try {
            await navigator.clipboard.writeText(lines.map(line => line.join(" · ")).join("\n"));
            output.textContent = label("已复制脱敏报告", "Redacted report copied");
          } catch { output.textContent = label("请手动复制诊断结果", "Select and copy the report manually"); }
        };
        report.scrollIntoView({ block: "nearest" });
      } catch (err) {
        if (!signal.aborted) output.textContent = err.blockedHost ? userscriptAccessHint(label, err.blockedHost) : err.message;
      } finally {
        if (testing === request) test.disabled = diagnose.disabled = false;
      }
    };
    form.oninput = form.onchange = (event) => {
      if (event.target === fields.profile) return;
      resetReport();
      dirty = true;
      output.textContent = label("尚未保存", "Unsaved changes");
    };
    if (optionsPage) {
      window.addEventListener("beforeunload", event => {
        if (dirty) event.preventDefault();
      });
    }
    form.querySelector('header button').onclick = () => {
      testing?.abort();
      cancelLoading();
      if (optionsPage) window.close();
      else {
        host.remove();
        if (settingsHost === host) settingsHost = null;
      }
    };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (!event.isTrusted || save.disabled) return;
      testing?.abort();
      cancelLoading();
      save.disabled = true;
      form.inert = true;
      try {
        const result = await service.save(readSettings());
        if (saved.cacheDays && !result.cacheDays) await service.diskCache({ action: "clear" }).catch(() => {});
        dirty = false;
        saved = result;
        profiles = result.profiles;
        selectProfile(profiles.find(p => p.id === current.id));
        presetKey = result.hunyuanKey;
        showCredential("hunyuanKey", presetKey);
        output.textContent = label("已保存", "Saved");
        if (!optionsPage) {
          if (!panel) {
            host.remove();
            if (settingsHost === host) settingsHost = null;
          }
          refreshConfig();
        }
      } catch (err) {
        output.textContent = err.message;
      } finally {
        form.inert = false;
        save.disabled = false;
      }
    };
    if (!panel) document.body.append(host);
  }

  if (optionsPage) {
    openSettings(new URLSearchParams(location.search).get("page"));
    return;
  }

  function cloudRequest(job, signal, onDelta) {
    signal.throwIfAborted();
    if (!extension) {
      return service.load().then((saved) => service.run(saved, job, signal, onDelta));
    }
    return new Promise((resolve, reject) => {
      const port = chrome.runtime.connect({ name: "x2img-translation" });
      const cancel = () => {
        port.disconnect();
        reject(signal.reason);
      };
      signal.addEventListener("abort", cancel, { once: true });
      port.onDisconnect.addListener(() => {
        signal.removeEventListener("abort", cancel);
        reject(new Error("连接中断，请重试"));
      });
      port.onMessage.addListener(({ result, error, delta }) => {
        if (delta) return onDelta?.(delta);
        signal.removeEventListener("abort", cancel);
        port.disconnect();
        if (error) reject(new Error(error));
        else resolve(result);
      });
      port.postMessage(job);
    });
  }

  async function localTranslate(text, target, signal, status, language) {
    const browser = typeof unsafeWindow === "undefined" ? window : unsafeWindow;
    if (!browser.Translator) throw new Error("此浏览器没有本地翻译，请切换翻译源");
    const script = draftLanguage(text);
    let sourceLanguage = script && script !== "latin" ? script : "en";
    if (language) sourceLanguage = language;
    else if (browser.LanguageDetector && await browser.LanguageDetector.availability() === "available") {
      const detector = await browser.LanguageDetector.create({ signal });
      try {
        const [guess] = await detector.detect(text, { signal });
        if (guess?.confidence >= 0.6) sourceLanguage = guess.detectedLanguage;
      } finally { detector.destroy(); }
    }
    const pair = { sourceLanguage, targetLanguage: target };
    if (sourceLanguage === target) return text;
    if (await browser.Translator.availability(pair) === "unavailable") throw new Error("本地翻译暂不支持这对语言");
    const translator = await browser.Translator.create({
      ...pair, signal,
      monitor(monitor) {
        monitor.addEventListener("downloadprogress", (event) => {
          if (!signal.aborted) status(`下载语言包 ${Math.round(event.loaded * 100)}%`);
        });
      },
    });
    try { return await translator.translate(text, { signal }); }
    finally { translator.destroy(); }
  }

  function readDraft(editor) {
    if (editor.matches("textarea")) return editor.value.replace(/\r\n/g, "\n");
    const blocks = [...editor.querySelectorAll('[data-block="true"]')];
    if (!blocks.length) return editor.innerText.replace(/\r\n/g, "\n");
    return blocks.map((block) => {
      if (!block.querySelector("img")) return block.textContent;
      const copy = block.cloneNode(true);
      copy.querySelectorAll("img").forEach((img) => img.replaceWith(img.alt));
      return copy.textContent;
    }).join("\n");
  }

  const dictionaries = new Map();
  const protectedTokens = /```[\s\S]*?```|(?<![a-zA-Z])`[^`\n]+`(?![a-zA-Z])|https?:\/\/[^\s<>，。！？、；：（）【】]+|@[A-Za-z0-9_]+|#[\p{L}\p{M}\p{N}_]+|\$[A-Za-z][A-Za-z0-9.]*|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*|⟦X\d+⟧/u;
  const numbers = /[+-]?\d+(?:[.,:]\d+)*[%％]?/u;
  const translationMarker = /⟦\s*X\s*(\d+)\s*⟧/gi;
  function configureGlossary(target) {
    let glossary;
    try { glossary = new Map([...service.parseGlossary(config.glossary), ...service.parseGlossary(config.glossaries[target] || "")]); }
    catch (error) {
      glossary = new Map();
      notify(error.message);
    }
    const words = [...glossary.keys()].sort((a, b) => b.length - a.length).map(word => {
      const start = /^\w/.test(word) ? "(?<!\\w)" : "";
      const end = /\w$/.test(word) ? "(?!\\w)" : "";
      return start + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + end;
    });
    const terms = words.length ? `|(${words.join("|")})` : "";
    dictionaries.set(target, { glossary, tokens: new RegExp(`${protectedTokens.source}${terms}|${numbers.source}`, "gu") });
  }

  function protect(text, target = config.target) {
    if (!dictionaries.has(target)) configureGlossary(target);
    const { glossary, tokens } = dictionaries.get(target);
    const parts = [];
    let matched = false;
    const masked = text.replace(tokens, (token, term) => {
      const replacement = glossary.get(term);
      if (replacement !== undefined) matched = true;
      parts.push(replacement ?? token);
      return `⟦X${parts.length - 1}⟧`;
    });
    const needsTranslation = /\p{L}/u.test(masked.replace(/⟦X\d+⟧/g, ""));
    return {
      masked, fingerprint: matched ? JSON.stringify([masked, parts]) : "", needsTranslation, hasWords: needsTranslation || matched,
      preview(output) {
        // A marker can span several deltas. Keep its unfinished suffix out of the page.
        const complete = output.replace(/⟦[^⟦⟧]*$/, "");
        return complete.replace(translationMarker, (_, index) => parts[index] ?? "").trimStart();
      },
      restore(output) {
        const seen = new Set();
        const restored = output.replace(translationMarker, (_, index) => {
          if (!parts[index] || seen.has(index)) throw new Error("译文标记异常，请重试或换翻译源");
          seen.add(index);
          return parts[index];
        });
        if (seen.size !== parts.length || !restored.trim()) throw new Error("译文缺少原文内容，请重试或换翻译源");
        return restored;
      },
    };
  }

  // X counts links as 23 and most CJK characters as two. Use a conservative
  // preview threshold when the account's long-post allowance is unknown.
  function weightedLength(text) {
    let weight = 0;
    for (const c of text.replace(/https?:\/\/\S+/g, "x".repeat(23))) {
      const n = c.codePointAt(0);
      weight += n <= 4351 || (n >= 8192 && n <= 8205) || (n >= 8208 && n <= 8223) || (n >= 8242 && n <= 8247) ? 1 : 2;
    }
    return weight;
  }

  function needsPreview(editor, text) {
    return editor.querySelector('b,strong,i,em,[style*="font-weight: bold"],[style*="font-style: italic"]') || weightedLength(text) > 280;
  }

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  async function replaceDraft(editor, text, valid) {
    // Draft.js pastes at its internal cursor. Wait for the browser's native
    // selectionchange and the editor's render before dispatching paste.
    editor.focus({ preventScroll: true });
    if (document.activeElement !== editor || !valid()) return false;
    const selection = window.getSelection();
    await nextFrame();
    if (!valid() || document.activeElement !== editor) return false;
    if (editor.matches("textarea")) {
      // A native edit keeps X's own state and the browser's undo history in step.
      editor.select();
      document.execCommand("insertText", false, text);
      await nextFrame();
      await nextFrame();
      return editor.isConnected && readDraft(editor) === text;
    }
    const original = readDraft(editor);
    if (original) {
      const selected = await new Promise(resolve => {
        const finish = ok => {
          clearTimeout(timer);
          document.removeEventListener("selectionchange", changed);
          resolve(ok);
        };
        const changed = event => {
          if (event.isTrusted) finish(true);
        };
        const timer = setTimeout(() => finish(false), 300);
        document.addEventListener("selectionchange", changed);
        selection.selectAllChildren(editor);
      });
      if (!selected) return false;
      await nextFrame();
      await nextFrame();
    } else selection.selectAllChildren(editor);
    if (!valid() || document.activeElement !== editor || !selection.rangeCount ||
        !editor.contains(selection.anchorNode) || !editor.contains(selection.focusNode)) return false;
    const range = selection.getRangeAt(0);
    if (original && (range.collapsed || range.toString() !== editor.textContent ||
        [...editor.querySelectorAll("img")].some(image => !selection.containsNode(image, false)))) return false;
    const data = new DataTransfer();
    data.setData("text/plain", text);
    const paste = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
    if (editor.dispatchEvent(paste) && !editor.querySelector('[data-block="true"]') && valid()) {
      if (text.includes("\n") && editor.contentEditable !== "plaintext-only") {
        // insertText creates extra paragraph breaks for consecutive newlines.
        const lines = document.createElement("div");
        lines.innerText = text;
        document.execCommand("insertHTML", false, lines.innerHTML);
      } else {
        document.execCommand("insertText", false, text);
      }
    }
    await nextFrame();
    await nextFrame();
    return editor.isConnected && readDraft(editor) === text;
  }

  function replyEditors(root) {
    const dialog = root.closest(replyDialog);
    return [...root.querySelectorAll(editorSelector)].filter(editor =>
      editor.closest(replyDialog) === dialog && !editor.parentElement.isContentEditable &&
      !editor.closest('[inert], [aria-hidden="true"]') && editor.getClientRects().length &&
      getComputedStyle(editor).visibility === "visible" && (editor.closest(tweetField) || root.querySelector(submitSelector)));
  }

  function emptyReply(editor) {
    return !editor.querySelector("img") && !readDraft(editor).replace(/\u200b/g, "").trim();
  }

  // The rebuilt client names the parent in the composer's address.
  function routedParent(editor) {
    if (!editor.matches(textField) || !editor.closest(replyDialog)) return "";
    const id = location.pathname.startsWith("/compose/") && new URLSearchParams(location.search).get("in_reply_to");
    return /^\d+$/.test(id) ? id : "";
  }

  // Return null while X is still loading the preview, false for a different post.
  function matchesReplyPost(editor, post) {
    const dialog = editor.closest(replyDialog);
    if (editor.matches(textField)) {
      const id = routedParent(editor);
      return id ? id === post.id : null;
    }
    // Only the parent preview above the editor identifies the reply. Quoted
    // posts and links in the body may point to completely different posts.
    const preview = selector => [...dialog.querySelectorAll(selector)].filter(node =>
      node.closest(replyDialog) === dialog && !node.contains(editor) &&
      !node.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"], article article, div[role="link"]:not([data-testid="tweet"])') &&
      (node.compareDocumentPosition(editor) & Node.DOCUMENT_POSITION_FOLLOWING));
    const parents = preview('article, [data-testid="tweet"]:not(article [data-testid="tweet"])');
    if (parents.length > 1) return false;
    const ids = new Set();
    const markedId = parents[0]?.dataset.xinkPost;
    if (markedId) ids.add(markedId);
    for (const link of preview('a[href*="/status/"]')) {
      if (link.closest('[data-testid="tweetText"]') ||
          (link.origin !== location.origin && !/(^|\.)(x|twitter)\.com$/i.test(link.hostname))) continue;
      const id = link.pathname.match(/^\/(?:\w+|i\/web)\/status\/(\d+)(?:\/|$)/)?.[1];
      if (id) ids.add(id);
    }
    if (ids.size) return ids.size === 1 && ids.has(post.id);

    // Compact previews can render the timestamp without a permalink.
    const names = preview('[data-testid="User-Name"]');
    const bodies = preview('[data-testid="tweetText"]');
    if (names.length > 1 || bodies.length > 1) return false;
    const name = names[0];
    let handle = name?.querySelector('a[href^="/"]')?.pathname.match(/^\/(\w+)\/?$/)?.[1];
    if (name && !handle) {
      const copy = name.cloneNode(true);
      copy.querySelectorAll("time").forEach(time => time.remove());
      handle = copy.textContent.match(/@(\w+)/)?.[1];
    }
    if (!handle) {
      const avatar = preview('[data-testid^="UserAvatar-Container-"]')[0];
      handle = avatar?.dataset.testid.slice("UserAvatar-Container-".length);
    }
    const date = preview('time[datetime]')[0]?.dateTime;
    const hasAuthor = handle && post.handle;
    const hasDate = date && post.date;
    if (hasAuthor && handle.toLowerCase() !== post.handle.toLowerCase()) return false;
    if (hasDate && Date.parse(date) !== Date.parse(post.date)) return false;
    if (hasAuthor && hasDate) return true;
    if ((!hasAuthor && !hasDate) || !bodies[0]?.hasChildNodes()) return null;
    const normalize = text => text.trim().replace(/\s+/g, " ");
    return normalize(reading.bodyText(bodies[0])) === normalize(post.text);
  }

  async function fillReply(button, post, text, signal) {
    const article = button.closest('article[data-testid="tweet"]');
    const id = post.id;
    if (!article) throw new Error(ui("贴文已更新，请重试", "The post changed. Try again."));
    const reply = [...article.querySelectorAll('[data-testid="reply"]:not([disabled]):not([aria-disabled="true"])')]
      .find(control => control.closest("article") === article && !control.closest('[data-testid="quoteTweet"]'));
    const current = () => !signal.aborted && button.isConnected && article.contains(button) &&
      button.dataset.tweetId === id && article.dataset.xinkPost === id;
    if (!current() || !reply || !/^\d+$/.test(id)) throw new Error(ui("未找到本帖回复入口，请复制草稿", "Could not find Reply on this post. Copy the draft instead."));
    // Inline replies must be adjacent to the detail post in the primary column.
    const inline = () => {
      if (location.pathname.match(/^\/\w+\/status\/(\d+)\/?$/)?.[1] !== id) return;
      const own = article.closest(replyDialog) ? [] : replyEditors(article).filter(editor => editor.matches(textField));
      if (own.length) return own.length === 1 ? own[0] : undefined;
      const cell = article.closest('[data-testid="cellInnerDiv"]') || article;
      if (!cell.closest('[data-testid="primaryColumn"]') || cell.closest(replyDialog)) return;
      const next = cell.nextElementSibling;
      if (!next || next.querySelector("article") || !next.querySelector('[data-testid="tweetButtonInline"]')) return;
      const editors = replyEditors(next);
      if (editors.length === 1) return editors[0];
    };
    async function insert(editor, matches) {
      const valid = () => current() && editor.isConnected && matches() && emptyReply(editor);
      if (!valid()) return false;
      instances.get(editor)?.cancel();
      insertingReply.add(editor);
      try { return await replaceDraft(editor, text, valid); }
      finally { insertingReply.delete(editor); }
    }
    const field = inline();
    if (field) {
      if (await insert(field, () => inline() === field)) return;
      throw new Error(ui("请确认本帖回复框为空，或复制草稿后粘贴", "Check that the reply box is empty, or copy and paste the draft."));
    }
    const dialogEditors = () => [...document.querySelectorAll(replyDialog)].flatMap(replyEditors);
    const previous = new Set(dialogEditors().map(editor => editor.closest(replyDialog)));
    const opened = () => dialogEditors().filter(editor => !previous.has(editor.closest(replyDialog)));
    reply.click();
    const deadline = performance.now() + 3500;
    while (current() && performance.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 80));
      const editors = opened();
      if (!editors.length) {
        const field = inline();
        if (!field) continue;
        if (await insert(field, () => inline() === field)) return;
        break;
      }
      if (editors.length !== 1) continue;
      const editor = editors[0];
      const match = matchesReplyPost(editor, post);
      if (match === null) continue;
      if (!match || !current() || !emptyReply(editor)) break;
      const matches = () => {
        const fields = opened();
        return fields.length === 1 && fields[0] === editor && matchesReplyPost(editor, post);
      };
      // X can replace a placeholder on focus. Resolve the new field before
      // dispatching paste, and never retry a paste that may have been handled.
      if (document.activeElement !== editor) {
        editor.focus({ preventScroll: true });
        await nextFrame();
        if (!editor.isConnected) continue;
        if (document.activeElement !== editor) break;
      }
      if (await insert(editor, matches)) return;
      break;
    }
    throw new Error(ui("无法确认本帖的空白回复框，请复制草稿后粘贴", "Could not verify an empty reply box for this post. Copy and paste the draft."));
  }

  function submitSlot(post, scope) {
    // The media strip can be a separate, clipped toolbar. Use the action row
    // that contains Reply, outside any nested counter and button wrappers.
    let slot = { parent: post.parentElement, before: post };
    for (let child = post; child.parentElement !== scope; child = child.parentElement) {
      const parent = child.parentElement;
      if (parent.matches(toolbarSelector)) return { parent, before: child };
      const style = getComputedStyle(parent);
      if (style.display.includes("flex") && style.flexDirection === "row") slot = { parent, before: child };
    }
    return slot;
  }

  function composerSlot(editor) {
    const field = editor.closest(tweetField);
    const dialog = editor.closest(replyDialog);
    const local = (root, selector) => [...root.querySelectorAll(selector)]
      .filter((node) => node.closest(replyDialog) === dialog);
    let toolbar;
    for (let root = editor.parentElement; root && root !== document.body; root = root.parentElement) {
      if (root.matches('main, [data-testid="primaryColumn"]')) break;
      if (local(root, editorSelector).length > 1) break;
      const posts = local(root, submitSelector).filter((post) => post.getClientRects().length);
      if (posts.length === 1) return { ...submitSlot(posts[0], root), post: posts[0] };
      if (field && !toolbar) toolbar = local(root, toolbarSelector).find((bar) => bar.getClientRects().length);
      if (root === dialog || root.matches('form, [data-composer], [data-testid="cellInnerDiv"]')) break;
    }
    if (editor.matches(textField)) return null;
    if (toolbar) return { parent: toolbar, before: null };
    // A confirmed tweet field can appear before either set of controls.
    if (!field) return null;
    const wrapper = field.closest('.DraftEditor-root') || field;
    return { parent: wrapper.parentElement, before: wrapper.nextSibling };
  }

  function notify(message) {
    document.querySelector('[data-x2img-notice]')?.remove();
    const box = document.createElement("div");
    box.dataset.x2imgNotice = "1";
    box.setAttribute("role", "status");
    box.textContent = message;
    setTimeout(() => box.remove(), 4200);
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = ui("关闭", "Close");
    close.onclick = () => box.remove();
    box.append(close);
    document.documentElement.append(box);
  }

  function replyParent(editor) {
    const dialog = editor.closest(replyDialog);
    if (editor.matches(textField)) {
      if (!dialog) return editor.closest("article[data-xink-post]");
      const id = routedParent(editor);
      return id ? document.querySelector(`article[data-xink-post="${id}"]`) || dialog : null;
    }
    if (dialog) {
      const posts = [...dialog.querySelectorAll('article[data-testid="tweet"]')].filter(post =>
        post.closest(replyDialog) === dialog && !post.parentElement.closest('article') &&
        !post.closest('[data-testid="quoteTweet"]') && !post.contains(editor) &&
        (post.compareDocumentPosition(editor) & Node.DOCUMENT_POSITION_FOLLOWING));
      if (posts.length === 1) return posts[0];
      // Keep ambiguous replies on their configured provider without sharing a guessed parent.
      const hasParentText = [...dialog.querySelectorAll('[data-testid="tweetText"]')].some(node =>
        !node.closest('[data-testid="quoteTweet"], [role="link"]') &&
        (node.compareDocumentPosition(editor) & Node.DOCUMENT_POSITION_FOLLOWING));
      return posts.length || hasParentText ? dialog : null;
    }
    const id = location.pathname.match(/^\/\w+\/status\/(\d+)\/?$/)?.[1];
    const column = editor.closest('[data-testid="primaryColumn"]');
    if (!id || !column) return null;
    const post = column.querySelector(`article[data-xink-post="${id}"]`);
    const cell = post?.closest('[data-testid="cellInnerDiv"]') || post;
    const next = cell?.nextElementSibling;
    if (next?.contains(editor) && !next.querySelector("article") && next.querySelector('[data-testid="tweetButtonInline"]')) return post;
    return column.querySelector('[data-testid="tweetButtonInline"]') ? column : null;
  }

  function replyIdentity(editor) {
    const parent = replyParent(editor);
    if (editor.matches(textField)) return routedParent(editor) || parent?.dataset.xinkPost || parent;
    return parent?.matches("article") ? parent.querySelector('a[href*="/status/"] time')?.closest("a").pathname || parent : parent;
  }

  function parentBody(parent) {
    if (!parent?.matches("article") || parent.hasAttribute("data-x2img-folded")) return null;
    return [...parent.querySelectorAll('[data-testid="tweetText"]')].find(node =>
      node.closest("article") === parent && !node.closest('[data-testid="quoteTweet"], [data-testid="card.wrapper"], div[role="link"]'));
  }

  function draftLanguage(text) {
    const words = text.replace(new RegExp(protectedTokens.source, "gu"), "");
    if (/[ぁ-ゖァ-ヺ]/u.test(words)) return "ja";
    if (/[가-힣]/u.test(words)) return "ko";
    const han = words.match(/\p{Script=Han}/gu)?.length || 0;
    // A brand name in a Chinese sentence is common. Switch only for a clearly dominant Latin phrase.
    if (han && (words.match(/\p{Script=Latin}+/gu)?.length || 0) < Math.max(4, han * 2)) return "zh";
    if (/\p{Script=Arabic}/u.test(words)) return "ar";
    if (/\p{Script=Cyrillic}/u.test(words)) return "ru";
    if (/\p{Script=Thai}/u.test(words)) return "th";
    if (/\p{Script=Latin}/u.test(words)) return "latin";
    return "";
  }

  function postLanguage(body) {
    if (!body) return "";
    const tag = body.lang.toLowerCase();
    let code = tag.split("-")[0];
    if (code === "in") code = "id";
    if (!code || ["und", "qme", "zxx"].includes(code)) code = draftLanguage(body.textContent);
    if (code === "zh") return reading.sameLanguage({ lang: tag.startsWith("zh") ? tag : "zh" }, body.textContent, "zh-Hans") ? "zh-Hans" : "zh-Hant";
    return Object.hasOwn(languages, code) ? code : "";
  }

  function replyLanguage(parent) {
    return config.smartReply ? postLanguage(parentBody(parent)) : "";
  }

  const latinLanguages = new Set(["en", "de", "es", "fr", "it", "pt", "id", "vi"]);
  function sameScriptLanguage(text, target) {
    const source = draftLanguage(text);
    if (source === "zh") return reading.sameLanguage({ lang: "zh" }, text, target);
    return source === target;
  }

  function draftTarget(parent, text) {
    const base = parent && config.replyTarget || config.target;
    const matched = replyLanguage(parent);
    if (matched && !sameScriptLanguage(text, matched)) return matched;
    if (!config.reverseTarget) return base;
    const other = base === config.reverseTarget ? config.target : config.reverseTarget;
    const source = draftLanguage(text);
    const matches = code => source === "latin" ? latinLanguages.has(code) : code.split("-")[0] === source;
    return matches(base) && !matches(other) ? other : base;
  }

  async function resolveDirection(parent, text, target, signal, automatic) {
    const other = target === config.reverseTarget ? config.target : config.reverseTarget;
    const smart = replyLanguage(parent);
    if (automatic && smart && sameScriptLanguage(text, smart)) return "";
    if (draftLanguage(text) !== "latin" || !latinLanguages.has(target) || (!smart && !latinLanguages.has(other))) return target;
    const detector = (typeof unsafeWindow === "undefined" ? window : unsafeWindow).LanguageDetector;
    try {
      if (!detector || await detector.availability() !== "available") return target;
      const instance = await detector.create({ signal });
      try {
        const [guess] = await instance.detect(text, { signal });
        if (guess?.confidence >= 0.6 && guess.detectedLanguage === target) {
          if (smart && automatic) return "";
          const fallback = parent && config.replyTarget || config.target;
          if (smart && fallback !== target) return fallback;
          return other || "";
        }
      } finally { instance.destroy(); }
    } catch { /* The browser may not have an installed language detector. */ }
    return target;
  }

  function translationPreview(editor, text, title, fill, dismiss) {
    const panel = document.createElement("div");
    panel.dataset.x2imgTranslationPreview = "1";
    // X lays its inline composer out as a grid and refocuses it on any press.
    panel.style.gridColumn = "1 / -1";
    panel.addEventListener("mousedown", event => event.stopPropagation());
    panel.lang = ui("zh-CN", "en");
    const root = panel.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{display:block;box-sizing:border-box;min-width:0;width:100%;margin:8px 0;container-type:inline-size;
          color:var(--xink-ink);--border:#8395a688;--hover:#1d9bf01c;--surface:#8395a60e;
          font:16px/1.5 TwitterChirp,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}
        section{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:8px 16px 14px}
        header,footer,button{display:flex;align-items:center;gap:8px}
        header{font-weight:700;margin-bottom:6px;overflow-wrap:anywhere}
        svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
        header>svg{color:var(--xink-link)}
        .text{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;max-height:min(40vh,320px);overflow:auto;scrollbar-width:thin;font-size:17px}
        footer{justify-content:flex-end;flex-wrap:wrap;margin-top:12px}
        .count{font-size:14px;font-weight:500;color:var(--xink-muted);white-space:nowrap}
        .over{color:#f4212e}
        .back:not(:empty){border-top:1px solid var(--border);margin-top:10px;padding-top:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px}
        .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
        .actions:empty{display:none}button:disabled{opacity:.55;cursor:wait}
        button{justify-content:center;box-sizing:border-box;min-height:44px;padding:0 16px;border:1px solid var(--border);border-radius:999px;
          cursor:pointer;background:transparent;font:inherit;font-size:15px;font-weight:700;line-height:1.3;color:inherit}
        button:hover{background:var(--hover)}
        :focus-visible{outline:2px solid var(--xink-link);outline-offset:2px}
        .close{width:44px;flex:none;border:0;margin:0 -8px 0 auto;padding:0}
        .fill{background:var(--xink-ink);color:var(--xink-paper);border:0}
        .fill:hover{opacity:.85}
        @container (max-width:320px){section{padding:6px 12px 12px}button{padding:0 12px}.text{font-size:16px}header>svg{display:none}}
      </style>
      <section aria-labelledby="title">
        <header>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10M14 18h6"/></svg>
          <span id="title"></span><span class="count"></span>
          <button type="button" class="close" title="${ui("关闭预览", "Close preview")}" aria-label="${ui("关闭预览", "Close preview")}">${dialogUI.closeIcon}</button>
        </header>
        <div class="text" dir="auto" tabindex="0" aria-label="${ui("译文", "Translation")}"></div>
        <div class="back" dir="auto" role="status"></div><div class="actions"></div>
        <footer>
          <button type="button" class="copy" aria-live="polite">${ui("复制译文", "Copy")}</button>
          <button type="button" class="fill" title="${ui("替换输入框中的文字", "Replace draft text")}">${ui("一键填入", "Replace draft")}</button>
        </footer>
      </section>`;
    root.querySelector("#title").textContent = title;
    const length = weightedLength(text);
    const count = root.querySelector(".count");
    count.textContent = ui(`约 ${length} / 280`, `~${length} / 280`);
    count.classList.toggle("over", length > 280);
    const content = root.querySelector(".text");
    content.textContent = text;
    root.querySelector(".close").onclick = dismiss;
    panel.onkeydown = event => {
      event.stopPropagation();
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        dismiss();
        editor.focus({ preventScroll: true });
      }
    };
    root.querySelector(".fill").onclick = (event) => { if (event.isTrusted) fill(); };
    const copy = root.querySelector(".copy");
    copy.onclick = async (event) => {
      if (!event.isTrusted) return;
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = ui("已复制", "Copied");
        setTimeout(() => { copy.textContent = ui("复制译文", "Copy"); }, 1800);
      } catch {
        if (!panel.isConnected) return;
        window.getSelection().selectAllChildren(content);
        notify(ui("已选中译文，请手动复制", "Copy the selected translation manually"));
      }
    };
    return panel;
  }

  function rememberTarget(target) {
    if (target === config.target) return;
    config.target = target;
    instances.forEach((item) => item.targetChanged());
    const saved = extension
      ? chrome.runtime.sendMessage({ type: "x2img-translation-target", target })
      : service.remember(target);
    saved.catch(() => false).then((ok) => { if (ok === false) notify("目标语言保存失败"); });
  }

  function mount(editor) {
    const host = document.createElement("div");
    host.dataset.x2imgComposer = "1";
    host.addEventListener("mousedown", event => event.stopPropagation());
    host.style.cssText = "display:inline-flex;flex:none;align-self:center;align-items:center";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{font:600 14px/1.3 TwitterChirp,-apple-system,"PingFang SC",sans-serif;color:var(--xink-link,#006bb3)}
        button,label{display:inline-flex;align-items:center;justify-content:center;height:36px;background:transparent;color:inherit;cursor:pointer;border:0;position:relative;box-sizing:border-box}
        button{gap:5px;padding:0 5px 0 8px;border-radius:20px 0 0 20px;font:inherit;white-space:nowrap}
        label{width:30px;border-radius:0 20px 20px 0}
        label:hover,button:enabled:hover{background:rgba(29,155,240,.12)}button:disabled{opacity:.45;cursor:default}
        select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
        button:focus-visible,label:focus-within{outline:2px solid currentColor;outline-offset:1px}
        svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
        label svg{width:17px} :host([data-compact]) span{display:none}
      </style>
      <button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span></span></button>
      <label><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select></select></label>`;
    const button = root.querySelector("button");
    const label = root.querySelector("span");
    const select = root.querySelector("select");
    const path = root.querySelector("button path");
    function localize() {
      host.lang = ui("zh-CN", "en");
      select.parentElement.title = ui("选择语言或翻译设置", "Language and translation settings");
      select.setAttribute("aria-label", ui("选择语言并翻译", "Choose a language and translate"));
      select.replaceChildren();
      addChoices(select, ui(languages, englishLanguages), config.target);
      select.add(new Option(ui("预览与优化译文", "Preview and edit translation"), "preview"));
      select.add(new Option(ui("翻译设置…", "Translation settings…"), "settings"));
    }
    let submit;
    const resize = new ResizeObserver((entries) => {
      const row = entries.find((entry) => entry.target === host.parentElement);
      if (row) host.toggleAttribute("data-compact", row.contentRect.width < 460);
      // Reply can sit in a wrapper with its own top margin. Match its visible center.
      host.style.translate = "";
      if (!submit?.isConnected) return;
      const target = submit.getBoundingClientRect();
      const control = host.getBoundingClientRect();
      const offset = target.top + target.height / 2 - control.top - control.height / 2;
      if (Math.abs(offset) < Math.min(control.height, target.height) / 2) {
        host.style.translate = `0 ${offset}px`;
      }
    });
    function place({ parent, before, post }) {
      if (parent !== host.parentElement || submit !== post) {
        resize.disconnect();
        submit = post;
        resize.observe(parent);
        if (submit) resize.observe(submit);
      }
      if (parent !== host.parentElement || (before !== host && before !== host.nextSibling)) {
        parent.insertBefore(host, before);
      }
      syncParent();
      if (host.lang !== ui("zh-CN", "en")) paint();
      if (preview) placePreview();
    }
    function syncParent() {
      const identity = replyIdentity(editor);
      if (identity !== parentIdentity) {
        parentIdentity = identity;
        manualTarget = "";
        undo = null;
        cancel();
      }
    }
    let undo = null;
    let pending = null;
    let preview = null;
    let previewRequest;
    let parentIdentity = replyIdentity(editor);
    let manualTarget = "";
    let composing = false;
    let composedDraft = null;
    let writing = false;
    let editTimer;
    let autoTimer;
    let autoRequest = false;
    let previous = readDraft(editor);

    function paint() {
      if (host.lang !== ui("zh-CN", "en")) localize();
      const parent = replyParent(editor);
      const target = manualTarget || draftTarget(parent, previous);
      const action = pending ? ui("取消翻译", "Cancel translation") : undo ? ui("撤销翻译", "Undo translation") :
        ui(`译成${languages[target]}`, `Translate to ${englishLanguages[target]}`);
      label.textContent = action;
      const provider = parent ? config.reply.provider : config.provider;
      button.title = `${action} · ${ui(providers, englishProviders)[provider]} · ${ui("约 ", "~")}${weightedLength(previous)} / 280`;
      button.setAttribute("aria-label", action);
      button.disabled = composing || writing || (!pending && !undo && !protect(previous).hasWords);
      select.disabled = composing || writing;
      select.value = target;
      // Lucide languages, undo-2 and x.
      path.setAttribute("d", pending ? "M6 6l12 12M18 6 6 18" : undo ? "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" : "m5 8 6 6m-7 0 6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10M14 18h6");
    }

    function placePreview() {
      // Use the column shared by this editor and its controls, outside Draft.js.
      let branch = editor;
      while (!branch.parentElement.contains(host)) branch = branch.parentElement;
      const layout = getComputedStyle(branch.parentElement);
      if (layout.display.includes("flex") && layout.flexDirection.startsWith("row")) {
        branch = branch.parentElement;
      }
      // When the toolbar is still loading, the fallback button follows the field.
      if (branch.nextSibling === host) branch = host;
      if (branch.nextSibling !== preview) branch.after(preview);
    }

    function dismissPreview() {
      previewRequest?.abort();
      previewRequest = null;
      preview?.remove();
      preview = null;
    }

    function cancel() {
      clearTimeout(autoTimer);
      pending?.abort();
      pending = null;
      autoRequest = false;
      dismissPreview();
      paint();
    }

    function targetChanged() {
      clearTimeout(editTimer);
      clearTimeout(autoTimer);
      if (autoRequest) cancel();
      else paint();
    }

    function sync() {
      syncParent();
      const current = readDraft(editor);
      if (previous === current || writing) return;
      previous = current;
      if (!current.trim()) manualTarget = "";
      undo = null;
      cancel();
    }

    function scheduleTranslation(event) {
      if (!config.autoTranslate || writing || insertingReply.has(editor)) return;
      if (composing || event.isComposing) {
        if (event.isTrusted && event.type === "input") composedDraft = previous;
        return;
      }
      if (!event.isTrusted && !(event.type === "compositionend" && composedDraft === previous)) return;
      // Draft.js can consume beforeinput and paste and render without a native input event.
      const before = previous;
      const checkChange = event.type === "beforeinput" || event.type === "paste";
      clearTimeout(editTimer);
      clearTimeout(autoTimer);
      editTimer = setTimeout(() => {
        if (composing || writing || document.activeElement !== editor || !editor.isConnected) return;
        sync();
        if (!config.autoTranslate || undo || pending || preview || !protect(previous).hasWords) return;
        if (checkChange && before === previous) return;
        const draft = previous;
        autoTimer = setTimeout(() => {
          if (!config.autoTranslate || composing || writing || document.hidden || document.activeElement !== editor ||
              !host.isConnected || !editor.isConnected || readDraft(editor) !== draft) return;
          if (!editor.closest(tweetField) && !submit?.isConnected) return;
          run(null, { automatic: true });
        }, 1000);
      }, 0);
    }

    async function run(target, { revert = false, prepared, automatic = false, previewOnly = false, remember = false } = {}) {
      sync();
      if (writing || composing) return;
      cancel();
      const before = readDraft(editor);
      const original = undo?.original ?? before;
      const parent = replyParent(editor);
      const parentId = parent?.querySelector('a[href*="/status/"] time')?.closest("a").pathname || parent?.dataset.xinkPost;
      const parentText = parentBody(parent)?.textContent;
      const scene = parent ? "reply" : "post";
      const { provider, origin, endpoint, model, revision } = parent ? config.reply : config;
      const canRewrite = provider === "custom";
      const infer = !target && !manualTarget && !revert && (config.reverseTarget || replyLanguage(parent));
      target ||= manualTarget || draftTarget(parent, original);
      const context = parent && config.replyContext && canRewrite ? parentText?.trim().slice(0, 1200) : "";
      if (!revert && prepared === undefined && !protect(original, target).hasWords) return;
      const job = { scene, provider, origin, endpoint, model, revision, target, automatic, manualTarget: target === manualTarget };
      const controller = new AbortController();
      pending = controller;
      autoRequest = automatic;
      const { signal } = controller;
      const valid = () => {
        if (signal.aborted || !editor.isConnected || !host.isConnected || composing || readDraft(editor) !== before) return false;
        const currentId = parent?.querySelector('a[href*="/status/"] time')?.closest("a").pathname || parent?.dataset.xinkPost;
        if (replyParent(editor) === parent && currentId === parentId && parentBody(parent)?.textContent === parentText) return true;
        controller.abort();
        dismissPreview();
        if (!automatic) notify("回复对象已变化，请重新翻译");
        return false;
      };
      function showPreview(text) {
        dismissPreview();
        const title = revert ? ui("原文", "Original") : ui(`${languages[target]}译文`, `${englishLanguages[target]} translation`);
        const panel = translationPreview(editor, text, title, () => {
          if (preview !== panel || !valid()) return;
          run(target, { revert, prepared: text, remember });
        }, dismissPreview);
        preview = panel;
        placePreview();
        if (!automatic) panel.scrollIntoView({ block: "nearest" });
        if (revert) return;
        const root = panel.shadowRoot;
        const output = root.querySelector(".back");
        const actions = root.querySelector(".actions");
        async function transform(operation) {
          if (preview !== panel || !valid()) return;
          previewRequest?.abort();
          const request = new AbortController();
          previewRequest = request;
          const back = operation === "back";
          const language = back ? config.backTarget : target;
          const controls = actions.querySelectorAll("button[data-rewrite]");
          if (!back) controls.forEach(control => { control.disabled = true; });
          output.textContent = back ? ui("正在回译…", "Back-translating…") : ui("正在优化译文…", "Revising…");
          try {
            const converted = await translateText(text, protect(text, language),
              { ...job, target: language, operation, automatic: back && automatic }, request.signal, { from: target });
            if (request.signal.aborted || preview !== panel || !valid()) return;
            if (back) output.textContent = `${ui(`回译 · ${languages[language]}`, `Back-translation · ${englishLanguages[language]}`)}\n${converted}`;
            else if (converted === text) output.textContent = ui("译文没有变化", "Translation unchanged");
            else if (operation === "shorten" && weightedLength(converted) >= weightedLength(text)) output.textContent = ui("未能缩短，请重试", "Could not shorten. Try again.");
            else showPreview(converted);
          } catch (error) {
            if (!request.signal.aborted) output.textContent = error.message || "操作失败，请重试";
          } finally {
            if (!back) controls.forEach(control => { control.disabled = false; });
          }
        }
        if (canRewrite) {
          for (const [operation, name] of [["polish", ui("润色", "Polish")], ["shorten", ui("智能缩短", "Shorten")]]) {
            const control = document.createElement("button");
            control.type = "button";
            control.textContent = name;
            control.dataset.rewrite = operation;
            control.title = ui(`使用${providers[provider]}，可能产生额外费用`, `Uses ${englishProviders[provider]}. Charges may apply.`);
            control.onclick = event => { if (event.isTrusted) transform(operation); };
            actions.append(control);
          }
        }
        if (config.backTranslate && config.backTarget !== target) transform("back");
      }
      paint();
      try {
        let result = prepared ?? original;
        if (!revert && prepared === undefined) {
          if (infer) {
            target = await resolveDirection(parent, original, target, signal, automatic);
            if (!valid()) return;
            if (!target || (replyLanguage(parent) && sameScriptLanguage(original, target))) {
              if (!automatic) notify("草稿已是目标语言，可用箭头选择其他语言");
              return;
            }
            job.target = target;
          }
          result = await translateText(original, protect(original, target), { ...job, context },
            signal, { status: s => { label.textContent = s; button.title = s; } });
          if (!valid()) return;
          if (automatic && result.trim() === original.trim()) return;
          if (result === original) throw new Error("译文与原文相同，请检查目标语言");
          if (context || previewOnly || config.backTranslate || automatic || needsPreview(editor, result) || original.split("\n").length !== result.split("\n").length) {
            showPreview(result);
            return;
          }
        }
        if (!valid()) return;
        writing = true;
        paint();
        const success = await replaceDraft(editor, result, valid);
        if (signal.aborted) return;
        if (!success) {
          if (!valid()) return;
          const selection = window.getSelection();
          if (editor.contains(selection.anchorNode)) selection.collapseToEnd();
          showPreview(result);
          notify("编辑器未接受替换，请重试或复制后粘贴");
          return;
        }
        undo = revert ? null : { original };
        previous = result;
        if (!revert && remember && !parent && !config.reverseTarget) rememberTarget(target);
      } catch (err) {
        if (!signal.aborted) notify(err.message || "翻译失败，请重试");
      } finally {
        if (pending === controller) pending = null;
        if (!pending) writing = false;
        if (editor.isConnected) {
          sync();
          paint();
        }
      }
    }

    button.onclick = (event) => {
      if (!event.isTrusted) return;
      if (pending) cancel();
      else run(null, { revert: Boolean(undo) });
    };
    select.onchange = (event) => {
      const target = select.value;
      paint();
      if (!event.isTrusted) return;
      if (target === "settings") return openSettings("translate");
      if (target === "preview") {
        if (!previous.trim()) return notify("请先输入要翻译的文字");
        return run(null, { previewOnly: true });
      }
      const separate = replyParent(editor) || config.reverseTarget;
      manualTarget = separate ? target : "";
      if (protect(previous, target).hasWords) run(target, { remember: true });
      else if (!separate) rememberTarget(target);
      else paint();
    };
    const lifetime = new AbortController();
    const opts = { signal: lifetime.signal };
    editor.addEventListener("input", (event) => { sync(); scheduleTranslation(event); }, opts);
    editor.addEventListener("paste", scheduleTranslation, opts);
    editor.addEventListener("beforeinput", (event) => {
      if (writing && event.isTrusted && event.inputType !== "insertText") cancel();
      scheduleTranslation(event);
    }, opts);
    editor.addEventListener("blur", () => {
      clearTimeout(editTimer);
      clearTimeout(autoTimer);
    }, opts);
    editor.addEventListener("compositionstart", () => {
      composing = true;
      composedDraft = null;
      cancel();
    }, opts);
    editor.addEventListener("compositionend", (event) => {
      composing = false;
      sync();
      paint();
      scheduleTranslation(event);
      composedDraft = null;
    }, opts);
    const watch = new MutationObserver(sync);
    watch.observe(editor, { subtree: true, childList: true, characterData: true });
    // Clearing a sent draft changes only the textarea's value. X disables its button then.
    if (editor.matches(textField)) {
      watch.observe(editor.closest("[data-composer]"), { subtree: true, attributeFilter: ["disabled", "aria-disabled"] });
    }
    paint();
    return {
      place, paint, cancel, targetChanged,
      resetTarget() {
        manualTarget = "";
        cancel();
      },
      remove() {
        clearTimeout(editTimer);
        clearTimeout(autoTimer);
        lifetime.abort();
        pending?.abort();
        dismissPreview();
        watch.disconnect();
        resize.disconnect();
        host.remove();
        instances.delete(editor);
      },
    };
  }

  function scan() {
    const editors = config?.enabled ? document.querySelectorAll(`[contenteditable], ${textField}`) : [];
    const active = new Set();
    for (const [editor, item] of instances) {
      if (!editor.isConnected) item.remove();
    }
    for (const editor of editors) {
      if (!editor.matches(editorSelector) || editor.parentElement?.isContentEditable) continue;
      const slot = composerSlot(editor);
      if (!slot) continue;
      if (!instances.has(editor)) {
        if (slot.parent.querySelector(':scope > [data-x2img-composer]')) continue;
        instances.set(editor, mount(editor));
      }
      active.add(editor);
      instances.get(editor).place(slot);
    }
    for (const [editor, item] of instances) {
      if (!active.has(editor)) item.remove();
    }
  }

  async function translateText(text, protectedText, job, signal, { from, status, preview, used }) {
    if (!protectedText.needsTranslation) return protectedText.restore(protectedText.masked);
    const snapshot = config;
    const fallbacks = job.operation || job.context || (job.provider === "local" && !snapshot.allowLocalFallback)
      ? [] : snapshot.fallbackProviders.filter(name => name !== job.provider);
    let attempt = job;
    for (;;) {
      signal.throwIfAborted();
      const stream = attempt.provider === "custom" && preview ? streamPreview(partial => {
        if (!signal.aborted) preview(protectedText.preview(partial));
      }) : null;
      try {
        const result = await translateOnce(text, protectedText, attempt, signal, stream?.update ?? status, from);
        signal.throwIfAborted();
        used?.(attempt.provider);
        if (attempt.fallbackFrom && !used && job.type !== "reading") notify(`已使用备用翻译源 · ${providers[attempt.provider]}`);
        return result;
      } catch (error) {
        signal.throwIfAborted();
        const transient = /^(HTTP (408|429|5\d\d)\b|请求超时|请求失败，请检查网络|连接中断)/.test(error.message);
        if (!fallbacks.length || (!transient && attempt.provider !== "local")) throw error;
        if (attempt.provider === "local" && !snapshot.allowLocalFallback) throw error;
        if (document.hidden && (job.automatic || job.type === "reading")) throw error;
        const provider = fallbacks.shift();
        attempt = { ...job, endpoint: undefined, model: undefined, ...snapshot.alternatives[provider],
          revision: job.revision, fallbackFrom: job.provider };
      } finally {
        if (stream) {
          stream.stop();
          preview("");
        }
      }
    }
  }

  function diskRequest(message) {
    return extension ? chrome.runtime.sendMessage({ ...message, type: "xink-reading-cache" }) : service.diskCache(message);
  }

  async function translateOnce(text, protectedText, job, signal, progress, from) {
    const { provider, endpoint, model, target, revision } = job;
    const key = JSON.stringify([text, protectedText.fingerprint, provider, endpoint, model, target, revision,
      provider === "local" ? from : null, job.operation, job.context || "", job.scene && config.draftStyle]);
    const persist = job.cacheable && ["manual-translation", "reading"].includes(job.type) &&
      config.reading.cacheDays && !service.privateSession();
    const epoch = config.reading.cacheEpoch;
    const started = Date.now();
    const retry = job.retry || job.operation === "shorten" || job.operation === "polish";
    return translationCache.run(key, signal, async (shared, report) => {
      let digest;
      if (persist) {
        // Built-in services have no custom prompt or model. The fingerprint covers the terms used by this text.
        const diskKey = provider === "edge" || provider === "local"
          ? [text, protectedText.fingerprint, provider, target, provider === "local" ? from : null] : key;
        const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([epoch, diskKey])));
        digest = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
        if (!retry) {
          const hit = await diskRequest({ action: "get", key: digest, epoch }).catch(() => null);
          if (typeof hit === "string" && hit) return hit;
        }
      }
      shared.throwIfAborted();
      if (document.hidden && (job.automatic || job.type === "reading")) throw new Error("页面已在后台，请返回后重试");
      // Share a snapshot so readers joining mid-stream can render the full prefix.
      let partial = "";
      const output = provider === "local"
        ? await localTranslate(protectedText.masked, target, shared, report, from)
        : await cloudRequest({ ...job, text: protectedText.masked }, shared, delta => {
          partial += delta;
          report(partial);
        });
      const restored = protectedText.restore(output);
      if (restored.trim() === text.trim() && !job.operation && !job.automatic && !job.type) {
        throw new Error("译文与原文相同，请检查目标语言或重试");
      }
      if (digest && !shared.aborted && restored.trim() !== text.trim()) {
        void diskRequest({ action: "put", key: digest, value: restored, epoch, started }).catch(() => {});
      }
      return restored;
    }, retry, progress);
  }

  async function setAuthor(change) {
    if (extension) {
      const response = await chrome.runtime.sendMessage({ ...change, type: "xink-reading-author" });
      if (!response?.ok) throw new Error(response?.error || "无法保存偏好");
    } else await service.setAuthor(change);
    await refreshConfig();
  }

  const summaryCache = createResultCache(50);
  const filterCache = new Map();
  const translationCache = createResultCache(150);
  const summaries = initSummaries({ cloudRequest, openSettings, weightedLength, notify, fillReply, postLanguage, cache: summaryCache, ui, englishLanguages });
  const analysis = initAnalysis({ cloudRequest, readPost: summaries.readPost, weightedLength, openSettings, notify, dialogUI });
  const configureFilter = initSmartFilter(cloudRequest, filterCache);
  async function addTerm(term) {
    if (extension) {
      const response = await chrome.runtime.sendMessage({ ...term, type: "xink-add-term" });
      if (!response?.ok) throw new Error(response?.error || "保存术语失败");
    } else await service.addTerm(term);
    await refreshConfig();
    notify(ui("已添加到阅读语言术语表", "Term saved for the reading language"));
  }
  const reading = initReadingTranslation({ translateText, protect, readPost: summaries.readPost, notify, addTerm, setAuthor, englishLanguages, englishProviders, dialogUI, ui });
  initPostExport({ extension, summaries, reading, notify, dialogUI });
  // Only a physical click starts a card request. Re-read the posts from X rather
  // than accepting text, API settings or credentials from a page message.
  let cardRequest;
  document.addEventListener("click", async event => {
    const button = event.composedPath()[0]?.closest?.("button[data-card-generate]");
    const root = button?.getRootNode();
    const dialog = root?.host?.closest("#xink-card-editor");
    if (!event.isTrusted || !dialog?.matches("#xink-card-editor[open]") || button.disabled || !config) return;
    const mode = button.dataset.cardGenerate;
    if (!["translation", "summary"].includes(mode)) return;
    const ids = [...root.querySelectorAll("[data-card-post]:checked")].map(input => input.value);
    if (!ids.length || ids.some(id => !/^\d+$/.test(id))) return;
    cardRequest?.abort();
    const controller = new AbortController();
    cardRequest = controller;
    const { signal } = controller;
    const cancel = () => controller.abort();
    dialog.addEventListener("close", cancel, { once: true, signal });
    dialog.addEventListener("xink-cancel-card", cancel, { once: true, signal });
    const send = detail => button.dispatchEvent(new CustomEvent("xink-card-result", { detail: JSON.stringify(detail) }));
    const onAbort = () => send({ cancelled: true });
    signal.addEventListener("abort", onAbort, { once: true });
    send({ busy: true });
    try {
      const posts = [];
      let author;
      for (const id of ids) {
        signal.throwIfAborted();
        const row = document.querySelector(`article[data-xink-post="${id}"]:not([data-x2img-folded])`);
        const control = row?.querySelector("[data-x2img-summary]");
        if (!control || control.dataset.tweetId !== id || (author && author !== row.dataset.xinkAuthor)) throw new Error("线程已更新，请重新打开图卡");
        author = row.dataset.xinkAuthor;
        const post = await summaries.readPost(control, signal);
        if (post.truncated || !post.text?.trim() || !row.isConnected || row.dataset.xinkPost !== id) throw new Error("请先打开贴文详情，确认正文完整");
        posts.push({ id, text: post.text.trim(), row });
      }
      signal.throwIfAborted();
      const selection = posts.map(({ id, text }) => ({ id, text }));
      const check = new CustomEvent("xink-check-selection", { detail: JSON.stringify(selection), cancelable: true });
      if (button.dispatchEvent(check)) throw new Error("正文已变化，请重新打开图卡");
      const results = [];
      if (mode === "summary") {
        const result = await summaries.getSummary(posts, signal);
        if (!result) return send({ cancelled: true });
        results.push(result);
      } else {
        for (const { row, text, id } of posts) {
          signal.throwIfAborted();
          if (!row.isConnected || row.dataset.xinkPost !== id || row.hasAttribute("data-x2img-folded")) throw new Error("线程已更新，请重新打开图卡");
          const source = row.querySelector("[data-xink-reading]") || row.querySelector("[data-x2img-source]");
          const existing = source && reading.existing(source, text);
          const from = source && reading.language(source, text);
          if (existing || (source && reading.sameLanguage(source, text, config.reading.target))) {
            results.push(existing || text);
            continue;
          }
          const masked = protect(text, config.reading.target);
          const job = { ...config.reading, type: "card-translation" };
          results.push(masked.hasWords ? await translateText(text, masked, job, signal, { from }) : text);
        }
      }
      if (!signal.aborted && dialog.open) send({ ids, texts: posts.map(post => post.text), mode, results });
    } catch (error) {
      if (!signal.aborted) send({ error: error.message });
    } finally {
      signal.removeEventListener("abort", onAbort);
      controller.abort();
      if (cardRequest === controller) cardRequest = null;
    }
  }, true);
  document.addEventListener("click", event => {
    if (!event.isTrusted || !event.target.closest?.("dialog#x2img-panel[open] [data-clear-cache]")) return;
    summaryCache.clear();
    analysis.clear();
    filterCache.clear();
    translationCache.clear();
  }, true);

  let latestRefresh = 0;
  async function refreshConfig() {
    const refresh = ++latestRefresh;
    let next;
    try {
      next = extension ? await chrome.runtime.sendMessage({ type: "x2img-translation-config" }) : service.publicConfig(await service.load());
      if (!next) throw new Error();
    } catch {
      if (refresh === latestRefresh) notify("读取或加密设置失败，请检查浏览器存储权限后重试");
      return;
    }
    if (refresh !== latestRefresh) return;
    if (next.invalidRoutes?.length && next.invalidRoutes.join() !== config?.invalidRoutes?.join()) {
      const names = { summary: "贴文总结", translation: "翻译", filter: "智能过滤" };
      notify(`请在 AI 助手中重新分配模型：${next.invalidRoutes.map(task => names[task]).join("、")}`);
    }
    const changed = config && (JSON.stringify(config.reply) !== JSON.stringify(next.reply) || config.revision !== next.revision || config.autoTranslate !== next.autoTranslate || config.provider !== next.provider || config.origin !== next.origin ||
      config.endpoint !== next.endpoint || config.model !== next.model || config.target !== next.target);
    if (!config || config.summary.revision !== next.summary.revision || config.cacheEnabled !== next.cacheEnabled) {
      summaryCache.clear(next.cacheEnabled);
    }
    if (!config || config.revision !== next.revision || config.cacheEnabled !== next.cacheEnabled) {
      translationCache.clear(next.cacheEnabled);
    }
    const termsChanged = config && (config.glossary !== next.glossary || JSON.stringify(config.glossaries) !== JSON.stringify(next.glossaries));
    const configChangedForCard = config && (termsChanged || JSON.stringify(config.reading) !== JSON.stringify(next.reading) ||
      JSON.stringify(config.summary) !== JSON.stringify(next.summary));
    if (!config || termsChanged || config.revision !== next.revision) dictionaries.clear();
    const editorModeChanged = config?.enabled !== next.enabled;
    config = next;
    if (editorModeChanged) observeEditors();
    if (extension) renderServiceStatus(document.querySelector("dialog#x2img-panel[open]"));
    if (configChangedForCard) {
      cardRequest?.abort();
      document.querySelector("#xink-card-editor")?.dispatchEvent(new Event("xink-card-config"));
    }
    summaries.configure(next.summary);
    analysis.configure(next.summary, next.cacheEnabled);
    configureFilter(next.filter);
    reading.configure(next.reading);
    if (termsChanged) reading.refreshTerms();
    instances.forEach((item) => changed ? item.resetTarget() : termsChanged ? item.cancel() : item.paint());
    if (editorModeChanged && (!document.hidden || !config.enabled)) scan();
  }

  function renderServiceStatus(panel) {
    const page = panel?.dataset.current;
    if (page !== "ai" && page !== "translate") return;
    const root = panel.querySelector(`[data-service="${page}"]`);
    if (!root) return;
    const label = (zh, en) => panel.lang === "en" ? en : zh;
    const off = label("关闭", "Off");
    const names = label(languages, englishLanguages);
    const ai = page === "ai";
    const heading = document.createElement("h3");
    heading.textContent = label("当前配置", "Current settings");
    root.replaceChildren(heading);
    if (config) {
      const { summary, filter, reading } = config;
      const rows = ai ? [
        [label("自定义模型", "Custom model"), summary.endpoint ? label("已配置", "Configured") : label("未配置", "Not configured")],
        [label("贴文总结", "Summaries"), summary.enabled ? names[summary.target] : off],
        [label("长文阈值", "Long post threshold"), summary.threshold],
        [label("智能过滤", "Smart filtering"), filter.enabled ? label(`每日最多 ${filter.limit} 次`, `${filter.limit} requests/day`) : off],
      ] : [
        [label("发帖翻译源", "Post provider"), label(providers, englishProviders)[config.provider]],
        [label("回复翻译源", "Reply provider"), label(providers, englishProviders)[config.reply.provider]],
        [label("阅读与图卡翻译源", "Reading and cards"), label(providers, englishProviders)[reading.provider]],
        [label("自动翻译贴文", "Auto-translate posts"), reading.enabled ? names[reading.target] : off],
        [label("发帖翻译", "Drafts"), config.enabled ? names[config.target] : off],
        [label("自动翻译草稿", "Auto-translate drafts"), config.autoTranslate ? label("开启", "On") : off],
      ];
      for (const [title, value] of rows) {
        const row = document.createElement("div");
        row.className = "row";
        const status = document.createElement("span");
        status.className = "status";
        status.textContent = value;
        row.append(title, status);
        root.append(row);
      }
    } else heading.textContent = label("配置暂不可用", "Settings unavailable");
    const edit = document.createElement("button");
    edit.className = "link";
    edit.textContent = ai ? label("在扩展中编辑 AI 设置", "Edit AI settings in extension") : label("在扩展中编辑翻译设置", "Edit translation in extension");
    edit.onclick = event => { if (event.isTrusted) openSettings(page, panel); };
    root.append(edit);
  }

  const mountedPanels = new WeakSet();
  document.addEventListener("xink-settings-page", async event => {
    const panel = event.target;
    if (!panel.matches?.("dialog#x2img-panel[open]")) return;
    const page = panel.dataset.current;
    if (page === "data") {
      const usage = await (extension ? chrome.runtime.sendMessage({ type: "xink-filter-usage" }) : service.filterUsage()).catch(() => null);
      const output = panel.querySelector("[data-usage]");
      if (output && usage) output.textContent = panel.lang === "en" ? `AI review requests today: ${usage.count}` : `今日 AI 复核请求 ${usage.count} 次`;
      return;
    }
    if (page !== "ai" && page !== "translate") return;
    if (extension) return renderServiceStatus(panel);
    if (mountedPanels.has(panel)) return;
    mountedPanels.add(panel);
    await openSettings(page, panel);
    if (!settingsHost) mountedPanels.delete(panel);
  });
  if (!extension && typeof GM_registerMenuCommand === "function") GM_registerMenuCommand("AI 设置", () => openSettings());
  if (extension) {
    chrome.runtime.onMessage.addListener((message) => {
      if (message?.type === "x2img-refresh-translation") refreshConfig();
    });
  } else if (typeof GM_addValueChangeListener === "function") {
    for (const key of ["x2img-translation-v1", "x2img-language"]) {
      GM_addValueChangeListener(key, (_key, _old, _next, remote) => {
        if (remote) refreshConfig();
      });
    }
  }
  let focusRefreshTimer = 0;
  window.addEventListener("focus", () => {
    if (focusRefreshTimer) return;
    focusRefreshTimer = setTimeout(() => {
      focusRefreshTimer = 0;
      refreshConfig();
    }, 160);
  });
  document.addEventListener("focusin", (event) => {
    if (document.hidden || !config?.enabled) return;
    const editor = event.target.closest?.(`${editable}, ${textField}`);
    if (editor?.matches(editorSelector) && !instances.has(editor)) scan();
  });
  const relevant = `${editorSelector}, ${tweetField}, ${toolbarSelector}, ${submitSelector}, [data-x2img-composer], [data-x2img-translation-preview]`;
  let scanFrame = 0;
  const editorChanges = new MutationObserver((records) => {
    if (scanFrame || document.hidden || !config?.enabled) return;
    const changed = records.some((record) => {
      if (record.attributeName === "data-xink-lang") return instances.size > 0;
      if (record.type === "attributes") return instances.has(record.target) || record.target.matches(relevant);
      for (const node of [...record.addedNodes, ...record.removedNodes]) {
        if (node.nodeType !== Node.ELEMENT_NODE || node.matches("[data-x2img-tools], [data-xink-translation], [data-x2img-result]")) continue;
        if (node.matches(relevant) || (node.childElementCount && node.querySelector(relevant))) return true;
      }
      return false;
    });
    if (!changed) return;
    scanFrame = requestAnimationFrame(() => { scanFrame = 0; scan(); });
  });
  function observeEditors() {
    editorChanges.disconnect();
    cancelAnimationFrame(scanFrame);
    scanFrame = 0;
    if (!document.body || document.hidden || !config?.enabled) return;
    editorChanges.observe(document.documentElement, { attributeFilter: ["data-xink-lang"] });
    editorChanges.observe(document.body, {
      childList: true, subtree: true, attributeFilter: ["contenteditable", "data-testid", "role"],
    });
  }
  document.addEventListener("visibilitychange", () => {
    observeEditors();
    if (!document.hidden && config?.enabled) scan();
  });
  refreshConfig();
})();
