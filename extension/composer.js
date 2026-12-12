(() => {
  "use strict";

  const service = X2Translation;
  const { extension, providers, languages } = service;
  const optionsPage = extension && location.protocol === "chrome-extension:";
  const tweetField = '[data-testid^="tweetTextarea"]';
  const editable = ':is([contenteditable="true"], [contenteditable="plaintext-only"], [contenteditable=""])';
  const editorSelector = `${tweetField} ${editable}, ${editable}:is(${tweetField}, [role="textbox"], .public-DraftEditor-content)`;
  const submitSelector = '[data-testid="tweetButtonInline"], [data-testid="tweetButton"]';
  const toolbarSelector = '[data-testid="toolBar" i]';
  const instances = new Map();
  let config;
  let settingsHost;

  function addChoices(select, choices, selected) {
    for (const [value, name] of Object.entries(choices)) select.add(new Option(name, value));
    select.value = selected;
  }

  function setupModelPicker(form, readSettings, clearKey) {
    const { model, endpoint, customKey } = form.elements;
    const fetchButton = form.querySelector("[data-models]");
    const list = form.querySelector("#model-options");
    const status = form.querySelector("#model-status");
    let models = [];
    let matches = [];
    let active = -1;
    let loading;

    function close() {
      list.hidden = true;
      model.setAttribute("aria-expanded", "false");
      model.removeAttribute("aria-activedescendant");
      active = -1;
    }

    function highlight(index) {
      list.children[active]?.setAttribute("aria-selected", "false");
      active = index;
      const option = list.children[index];
      option.setAttribute("aria-selected", "true");
      model.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    }

    function show(all = false) {
      if (!models.length) return;
      const query = model.value.trim().toLowerCase();
      matches = all ? models : models.filter((id) => id.toLowerCase().includes(query));
      status.textContent = matches.length ? "" : "列表中没有匹配项，将使用手动输入的模型 ID";
      close();
      if (!matches.length) return;
      list.replaceChildren(...matches.map((id, index) => {
        const item = document.createElement("div");
        item.id = `model-${index}`;
        item.setAttribute("role", "option");
        item.textContent = id;
        return item;
      }));
      list.hidden = false;
      model.setAttribute("aria-expanded", "true");
      const exact = matches.findIndex((id) => id.toLowerCase() === query);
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
      matches = [];
      list.replaceChildren();
      status.textContent = "";
      fetchButton.disabled = false;
      close();
    }
    let previousEndpoint = endpoint.value.trim();
    endpoint.addEventListener("input", () => {
      const address = endpoint.value.trim();
      if (previousEndpoint && address !== previousEndpoint) clearKey();
      previousEndpoint = address;
      reset();
    });
    customKey.addEventListener("input", reset);
    fetchButton.onclick = async (event) => {
      if (!event.isTrusted) return;
      reset();
      loading = new AbortController();
      const { signal } = loading;
      fetchButton.disabled = true;
      status.textContent = "正在拉取模型列表…";
      try {
        const ids = await service.listModels(readSettings(), signal);
        if (signal.aborted) return;
        model.focus();
        models = ids;
        const query = model.value.trim().toLowerCase();
        const filterTyped = query && !models.includes(model.value) && models.some((id) => id.toLowerCase().includes(query));
        show(!filterTyped);
      } catch (err) {
        if (!signal.aborted) status.textContent = `${err.message}，可手动填写模型 ID`;
      } finally {
        if (!signal.aborted) {
          fetchButton.disabled = false;
          loading = null;
        }
      }
    };
    return () => { if (loading) reset(); };
  }

  async function openSettings() {
    if (extension && !optionsPage) {
      const opened = await chrome.runtime.sendMessage({ type: "x2img-translation-settings" }).catch(() => false);
      if (!opened) notify("打开 AI 设置失败，请刷新页面后重试");
      return;
    }
    let saved;
    try { saved = await service.load(); }
    catch { notify("读取或加密设置失败，请检查浏览器存储权限后重试"); return; }
    settingsHost?.remove();
    const host = document.createElement("div");
    settingsHost = host;
    host.dataset.x2imgAiSettings = "1";
    host.addEventListener("keydown", (event) => event.stopPropagation());
    if (!optionsPage) host.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(15,20,25,.35)";
    const root = host.attachShadow({ mode: optionsPage ? "open" : "closed" });
    root.innerHTML = `
      <style>
        :host{color-scheme:light dark;display:block;font:15px/1.5 TwitterChirp,-apple-system,"PingFang SC",sans-serif}
        *{box-sizing:border-box}
        form{margin:4vh auto 0;width:min(500px,calc(100% - 24px));background:Canvas;color:CanvasText;padding:0 22px;max-height:92vh;overflow:auto;border-radius:16px}
        header,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:12px}
        header,footer{position:sticky;top:0;padding:14px 0;background:Canvas;z-index:1}footer{top:auto;bottom:0}
        h2{font-size:20px;margin:0}h3{font-size:16px;margin:0}label{display:block;font-weight:600;margin:12px 0 0}
        section{padding:16px 0;border-top:1px solid #87939d50}.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pair label{min-width:0}
        input,select,button{font:inherit;accent-color:#1d9bf0}input:not([type=checkbox]),select{margin-top:6px;width:100%;padding:10px;border:1px solid #87939d;border-radius:8px;background:Canvas;color:CanvasText;font-weight:400}
        input[type=checkbox]{height:18px;width:18px}button{cursor:pointer;border:0;font-weight:650;background:transparent;color:inherit}
        button[type=submit]{color:Canvas;background:CanvasText;padding:9px 22px;border-radius:24px;white-space:nowrap}
        header button{font-size:22px}button[data-test],button[data-models],button[data-clear]{white-space:nowrap;font-size:14px;color:LinkText;padding:6px 0}
        .credential{margin-top:12px}.credential label{margin:0}
        .model-label{margin-top:8px}.model-label label,#model{margin:0}
        .picker{position:relative}#model-options{position:absolute;top:calc(100% + 4px);width:100%;max-height:min(210px,30vh);overflow:auto;overscroll-behavior:contain;background:Canvas;color:CanvasText;border:1px solid #87939d;border-radius:8px;box-shadow:0 6px 18px #0002;z-index:2}
        [role=option]{padding:8px 10px;cursor:pointer;overflow-wrap:anywhere;font-size:14px}
        [role=option]:hover{background:#1d9bf01a}[role=option][aria-selected=true]{background:#1d9bf033;font-weight:600}
        #model-status:empty{display:none}
        button:disabled{opacity:.55;cursor:wait}
        p,output{margin:8px 0 0;font-size:13px;opacity:.8;overflow-wrap:anywhere}output{margin:0}
        a{color:LinkText}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #1d9bf0;outline-offset:2px}
      </style>
      <form autocomplete="off">
        <header><h2>Xink · AI 设置</h2><button type="button" aria-label="关闭" title="关闭">×</button></header>
        <section>
          <div class="row"><h3>自定义 LLM</h3><button type="button" data-test>测试连接</button></div>
          <label>API 地址<input type="text" name="endpoint" spellcheck="false" placeholder="https://api.example.com/v1"></label>
          <div class="row credential"><label for="customKey">API Key（可选）</label><button type="button" data-clear="customKey" hidden>清除密钥</button></div>
          <input id="customKey" type="password" name="customKey" autocomplete="new-password">
          <div class="row model-label"><label for="model">模型名</label><button type="button" data-models>拉取模型列表</button></div>
          <div class="picker">
            <input type="text" name="model" id="model" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="model-options" spellcheck="false" placeholder="搜索或输入模型 ID">
            <div id="model-options" role="listbox" aria-label="可用模型" hidden></div>
          </div>
          <p id="model-status" role="status"></p>
          <p>支持 OpenAI Chat Completions 兼容接口。点击总结时会将当前贴文正文发送到该地址。</p>
        </section>
        <section>
          <h3>贴文总结</h3>
          <label class="row">显示 AI 总结按钮<input type="checkbox" name="summaryEnabled"></label>
          <div class="pair">
            <label>总结语言<select name="summaryTarget"></select></label>
            <label>长文阈值<input type="number" min="1" step="1" required name="threshold"></label>
          </div>
          <p>超过阈值直接总结，短文先确认。一个汉字计 2，英文字母计 1。</p>
        </section>
        <section>
          <h3>智能过滤</h3>
          <label class="row">AI 复核疑似贴文<input type="checkbox" name="filterEnabled"></label>
          <p>开启后，可见的疑似贴文会向自定义模型发送脱敏正文片段，每批最多 5 条，可能产生费用。</p>
          <p data-usage></p>
          <div data-rules>
            ${Object.entries(service.categories).map(([key, label]) => `<label class="row">${label}<input type="checkbox" name="category" value="${key}"></label>`).join("")}
            <label>自定义复核规则<input type="text" name="filterRule" maxlength="300" placeholder="例如：交易群推广，保留风险提示"></label>
            <label>每日请求上限<input type="number" name="filterLimit" min="1" max="500" step="1" required></label>
          </div>
        </section>
        <section>
        <h3>翻译服务</h3>
        <label>翻译源<select name="provider"></select></label>
        <p data-note></p>
        <div data-hunyuan>
          <div class="row credential"><label for="hunyuanKey">硅基流动 API Key</label><button type="button" data-clear="hunyuanKey" hidden>清除密钥</button></div>
          <input id="hunyuanKey" type="password" name="hunyuanKey" autocomplete="new-password">
          <p><a href="https://cloud.siliconflow.cn/account/ak" target="_blank" rel="noreferrer">获取密钥</a> · <a href="https://www.siliconflow.cn/pricing" target="_blank" rel="noreferrer">查看价格</a></p>
        </div>
        </section>
        <section>
          <h3>阅读翻译</h3>
          <label class="row">自动翻译可见贴文<input type="checkbox" name="readingEnabled"></label>
          <div class="pair">
            <label>阅读语言<select name="readingTarget"></select></label>
            <label>显示方式<select name="readingMode"><option value="both">双语</option><option value="translated">仅译文</option></select></label>
          </div>
          <p data-reading-note></p>
        </section>
        <section>
        <h3>发帖翻译</h3>
        <label class="row">在发帖工具栏显示翻译<input type="checkbox" name="enabled"></label>
        <label>目标语言<select name="target"></select></label>
        <label class="row">自动翻译草稿<input type="checkbox" name="autoTranslate" aria-describedby="auto-note"></label>
        <p id="auto-note"></p>
        </section>
        <footer><output role="status"></output><button type="submit">保存</button></footer>
      </form>`;
    const form = root.querySelector("form");
    const fields = form.elements;
    const output = form.querySelector("output");
    const notes = {
      edge: "免密钥。由 Microsoft 提供翻译，Edge 内部接口可能限流或调整。",
      local: "在设备上翻译，首次使用可能需要下载语言包。",
      hunyuan: "由硅基流动的 tencent/Hunyuan-MT-7B 翻译。费用以平台当前价格为准。",
      custom: "使用上方配置的自定义模型。",
    };
    addChoices(fields.provider, providers, saved.provider);
    addChoices(fields.target, languages, saved.target);
    addChoices(fields.readingTarget, languages, saved.readingTarget);
    fields.readingEnabled.checked = saved.readingEnabled === true;
    fields.readingMode.value = saved.bilingual === false ? "translated" : "both";
    addChoices(fields.summaryTarget, languages, saved.summaryTarget);
    fields.summaryEnabled.checked = saved.summaryEnabled;
    fields.filterEnabled.checked = saved.filterEnabled === true;
    fields.filterRule.value = saved.filterRule;
    fields.filterLimit.value = saved.filterLimit;
    for (const input of fields.category) input.checked = saved.filterCategories.includes(input.value);
    fields.filterEnabled.onchange = () => { form.querySelector("[data-rules]").hidden = !fields.filterEnabled.checked; };
    fields.filterEnabled.onchange();
    service.filterUsage().then(({ count }) => {
      form.querySelector("[data-usage]").textContent = `今日已请求 ${count} 次`;
    }).catch(() => {});
    fields.threshold.value = saved.threshold;
    fields.enabled.checked = saved.enabled;
    fields.autoTranslate.checked = saved.autoTranslate === true && saved.enabled;
    for (const key of ["endpoint", "model"]) fields[key].value = saved[key];
    function showCredential(name, value) {
      saved[name] = value;
      fields[name].value = "";
      fields[name].placeholder = value ? "已加密保存，输入新密钥可替换" : "";
      form.querySelector(`[data-clear="${name}"]`).hidden = !value;
    }
    for (const button of form.querySelectorAll("[data-clear]")) {
      const name = button.dataset.clear;
      showCredential(name, saved[name]);
      button.onclick = () => {
        showCredential(name, "");
        fields[name].dispatchEvent(new Event("input", { bubbles: true }));
        fields[name].focus();
      };
    }
    const update = () => {
      const provider = fields.provider.value;
      form.querySelector("[data-note]").textContent = notes[provider];
      form.querySelector("[data-reading-note]").textContent = provider === "local" ? "在本机翻译。" : "开启后，可见的外语贴文正文将发送到所选翻译服务，可能产生费用。";
      form.querySelector("[data-hunyuan]").hidden = provider !== "hunyuan";
      fields.autoTranslate.disabled = !fields.enabled.checked;
      if (fields.autoTranslate.disabled) fields.autoTranslate.checked = false;
      form.querySelector("#auto-note").textContent = provider === "local"
        ? "开启后，停笔 1 秒在本机翻译并预览。"
        : "开启后，每次停笔 1 秒会将当前草稿发给所选服务并预览译文，可能产生费用。";
    };
    update();
    fields.provider.onchange = update;
    fields.enabled.onchange = update;
    function readSettings() {
      const next = { enabled: fields.enabled.checked, summaryEnabled: fields.summaryEnabled.checked, threshold: fields.threshold.valueAsNumber };
      next.autoTranslate = fields.enabled.checked && fields.autoTranslate.checked;
      next.readingEnabled = fields.readingEnabled.checked;
      next.readingTarget = fields.readingTarget.value;
      next.bilingual = fields.readingMode.value === "both";
      next.filterEnabled = fields.filterEnabled.checked;
      next.filterLimit = fields.filterLimit.valueAsNumber;
      next.filterRule = fields.filterRule.value.trim();
      next.filterCategories = [...fields.category].filter((input) => input.checked).map((input) => input.value);
      for (const key of ["provider", "target", "endpoint", "model", "summaryTarget"]) {
        next[key] = fields[key].value.trim();
      }
      next.customKey = fields.customKey.value.trim() || (next.endpoint === saved.endpoint ? saved.customKey : "");
      next.hunyuanKey = fields.hunyuanKey.value.trim() || saved.hunyuanKey;
      return next;
    }
    const cancelLoading = setupModelPicker(form, readSettings, () => showCredential("customKey", ""));
    let testing;
    const test = form.querySelector("[data-test]");
    const save = form.querySelector('[type="submit"]');
    test.onclick = async (event) => {
      if (!event.isTrusted) return;
      testing = new AbortController();
      test.disabled = true;
      output.textContent = "正在测试连接…";
      try {
        await service.testConnection(readSettings(), testing.signal);
        if (!testing.signal.aborted) output.textContent = "连接成功";
      } catch (err) {
        if (!testing.signal.aborted) output.textContent = err.message;
      } finally {
        test.disabled = false;
      }
    };
    form.oninput = form.onchange = () => { testing?.abort(); output.textContent = ""; };
    form.querySelector('header button').onclick = () => {
      testing?.abort();
      cancelLoading();
      if (optionsPage) window.close();
      else host.remove();
    };
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (!event.isTrusted) return;
      testing?.abort();
      cancelLoading();
      const next = readSettings();
      save.disabled = true;
      try {
        const result = await service.save(next);
        saved.endpoint = result.endpoint;
        showCredential("customKey", result.customKey);
        showCredential("hunyuanKey", result.hunyuanKey);
        output.textContent = "已保存";
        if (optionsPage) {
          // The isolated script cannot observe changes to trusted storage.
          for (const tab of await chrome.tabs.query({})) {
            if (tab.id) chrome.tabs.sendMessage(tab.id, { type: "x2img-refresh-translation" }).catch(() => {});
          }
        } else {
          host.remove();
          refreshConfig();
        }
      } catch (err) {
        output.textContent = err.message;
      } finally {
        save.disabled = false;
      }
    };
    document.documentElement.appendChild(host);
  }

  if (optionsPage) {
    openSettings();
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
    let sourceLanguage = /\p{Script=Han}/u.test(text) ? "zh" : "en";
    if (language) sourceLanguage = language;
    else if (browser.LanguageDetector && await browser.LanguageDetector.availability() === "available") {
      const detector = await browser.LanguageDetector.create({ signal });
      try {
        const [guess] = await detector.detect(text, { signal });
        if (guess?.confidence >= 0.6) sourceLanguage = guess.detectedLanguage;
      } finally { detector.destroy(); }
    } else if (/[ぁ-ヿ]/u.test(text)) sourceLanguage = "ja";
    else if (/[가-힣]/u.test(text)) sourceLanguage = "ko";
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
    const blocks = [...editor.querySelectorAll('[data-block="true"]')];
    if (!blocks.length) return editor.innerText.replace(/\r\n/g, "\n");
    return blocks.map((block) => {
      if (!block.querySelector("img")) return block.textContent;
      const copy = block.cloneNode(true);
      copy.querySelectorAll("img").forEach((img) => img.replaceWith(img.alt));
      return copy.textContent;
    }).join("\n");
  }

  function protect(text) {
    const parts = [];
    const tokens = /https?:\/\/[^\s<>，。！？、；：（）【】]+|@[A-Za-z0-9_]+|#[\p{L}\p{M}\p{N}_]+|\$[A-Za-z][A-Za-z0-9.]*|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*|[+-]?\d+(?:[.,:]\d+)*[%％]?|⟦X\d+⟧/gu;
    const masked = text.replace(tokens, (token) => {
      parts.push(token);
      return `⟦X${parts.length - 1}⟧`;
    });
    return {
      masked,
      hasWords: /[\p{L}]/u.test(masked.replace(/⟦X\d+⟧/g, "")),
      restore(output) {
        const seen = new Set();
        const restored = output.replace(/⟦\s*X\s*(\d+)\s*⟧/gi, (_, index) => {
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
    // Draft.js applies paste to its own selection. Let it observe the whole
    // selection before sending text through its normal paste handler.
    editor.focus({ preventScroll: true });
    if (document.activeElement !== editor || !valid()) return false;
    const selection = window.getSelection();
    await nextFrame();
    if (!valid() || document.activeElement !== editor) return false;
    selection.selectAllChildren(editor);
    document.dispatchEvent(new Event("selectionchange"));
    if (!valid() || !editor.contains(selection.anchorNode)) return false;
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
    const dialog = editor.closest('[role="dialog"]');
    const local = (root, selector) => [...root.querySelectorAll(selector)]
      .filter((node) => node.closest('[role="dialog"]') === dialog);
    let toolbar;
    for (let root = editor.parentElement; root && root !== document.body; root = root.parentElement) {
      if (root.matches('main, [data-testid="primaryColumn"]')) break;
      if (local(root, editorSelector).length > 1) break;
      const posts = local(root, submitSelector).filter((post) => post.getClientRects().length);
      if (posts.length === 1) return { ...submitSlot(posts[0], root), post: posts[0] };
      if (field && !toolbar) toolbar = local(root, toolbarSelector).find((bar) => bar.getClientRects().length);
      if (root === dialog || root.matches('form, [data-testid="cellInnerDiv"]')) break;
    }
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
    box.style.cssText = "position:fixed;bottom:26px;left:50%;transform:translateX(-50%);max-width:min(440px,90vw);z-index:2147483647;padding:14px 16px;border-radius:14px;color:white;background:#15202b;font:14px/1.5 TwitterChirp,system-ui,sans-serif;box-shadow:0 8px 30px #0003;overflow-wrap:anywhere";
    box.setAttribute("role", "status");
    box.textContent = message;
    setTimeout(() => box.remove(), 4200);
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "关闭";
    close.style.cssText = "background:transparent;color:#8dd2ff;cursor:pointer;border:0;padding:4px 8px;font:inherit";
    close.onclick = () => box.remove();
    box.append(close);
    document.documentElement.append(box);
  }

  function translationPreview(editor, text, title, fill, dismiss) {
    const panel = document.createElement("div");
    panel.dataset.x2imgTranslationPreview = "1";
    // X can use a different theme from the OS, including its dim blue theme.
    for (let node = editor; node; node = node.parentElement) {
      const rgb = getComputedStyle(node).backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
      if (!rgb) continue;
      panel.toggleAttribute("data-dark", +rgb[1] * 299 + +rgb[2] * 587 + +rgb[3] * 114 < 128000);
      break;
    }
    const root = panel.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{display:block;box-sizing:border-box;min-width:0;width:100%;margin:8px 0;container-type:inline-size;
          color:#0f1419;--border:#cfd9de;--hover:#0f141910;--surface:#f7f9f9;--on-primary:white;
          font:16px/1.5 TwitterChirp,-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif}
        :host([data-dark]){color-scheme:dark;color:#e7e9ea;--border:#536471;--hover:#ffffff14;--surface:#ffffff0a;--on-primary:#0f1419}
        section{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:8px 16px 14px}
        header,footer,button{display:flex;align-items:center;gap:8px}
        header{font-weight:700;margin-bottom:6px}
        svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
        header>svg{color:#1d9bf0}
        .text{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;max-height:min(40vh,320px);overflow:auto;scrollbar-width:thin;font-size:17px}
        footer{justify-content:flex-end;flex-wrap:wrap;margin-top:14px}
        button{justify-content:center;box-sizing:border-box;min-height:38px;padding:0 16px;border:1px solid var(--border);border-radius:999px;
          cursor:pointer;background:transparent;font:inherit;font-size:15px;font-weight:700;line-height:1.3;color:inherit}
        button:hover{background:var(--hover)}
        :focus-visible{outline:2px solid #1d9bf0;outline-offset:2px}
        .close{width:36px;min-height:36px;border:0;margin:0 -8px 0 auto;padding:0}
        .fill{background:#0f1419;color:var(--on-primary);border:0}
        :host([data-dark]) .fill{background:#eff3f4}
        .fill:hover{opacity:.85}
        @container (max-width:320px){section{padding:6px 12px 12px}button{padding:0 12px}.text{font-size:16px}}
      </style>
      <section aria-labelledby="title">
        <header>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10M14 18h6"/></svg>
          <span id="title"></span>
          <button type="button" class="close" title="关闭预览" aria-label="关闭预览"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </header>
        <div class="text" dir="auto" tabindex="0" aria-label="译文"></div>
        <footer>
          <button type="button" class="copy" aria-live="polite">复制译文</button>
          <button type="button" class="fill" title="替换输入框中的文字">一键填入</button>
        </footer>
      </section>`;
    root.querySelector("#title").textContent = title;
    const content = root.querySelector(".text");
    content.textContent = text;
    root.querySelector(".close").onclick = dismiss;
    root.querySelector(".fill").onclick = (event) => { if (event.isTrusted) fill(); };
    const copy = root.querySelector(".copy");
    copy.onclick = async (event) => {
      if (!event.isTrusted) return;
      try {
        await navigator.clipboard.writeText(text);
        copy.textContent = "已复制";
        setTimeout(() => { copy.textContent = "复制译文"; }, 1800);
      } catch {
        if (!panel.isConnected) return;
        window.getSelection().selectAllChildren(content);
        notify("已选中译文，请手动复制");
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
    host.style.cssText = "display:inline-flex;flex:none;align-self:center;align-items:center";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{font:600 14px/1.3 TwitterChirp,-apple-system,"PingFang SC",sans-serif;color:#1d9bf0}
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
      <label title="选择语言或翻译设置"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><select aria-label="选择语言并翻译"></select></label>`;
    const button = root.querySelector("button");
    const label = root.querySelector("span");
    const select = root.querySelector("select");
    const path = root.querySelector("button path");
    addChoices(select, languages, config.target);
    select.add(new Option("AI 设置…", "settings"));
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
      if (preview) placePreview();
    }
    let undo = null;
    let pending = null;
    let preview = null;
    let composing = false;
    let composedDraft = null;
    let writing = false;
    let editTimer;
    let autoTimer;
    let autoRequest = false;
    let previous = readDraft(editor);

    function paint() {
      const action = pending ? "取消翻译" : undo ? "撤销翻译" : `译成${languages[config.target]}`;
      label.textContent = action;
      button.title = `${action} · ${providers[config.provider]}`;
      button.setAttribute("aria-label", action);
      button.disabled = composing || writing || (!pending && !undo && !protect(previous).hasWords);
      select.disabled = composing || writing;
      select.value = config.target;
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
      const current = readDraft(editor);
      if (previous === current || writing) return;
      previous = current;
      undo = null;
      cancel();
    }

    function scheduleTranslation(event) {
      if (!config.autoTranslate || writing) return;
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
          run(config.target, { automatic: true });
        }, 1000);
      }, 0);
    }

    async function run(target, { revert = false, prepared, automatic = false } = {}) {
      sync();
      if (writing || composing) return;
      cancel();
      const before = readDraft(editor);
      const original = undo?.original ?? before;
      const protectedText = protect(original);
      if (!protectedText.hasWords) return;
      const controller = new AbortController();
      pending = controller;
      autoRequest = automatic;
      const { signal } = controller;
      const valid = () => !signal.aborted && editor.isConnected && host.isConnected && !composing && readDraft(editor) === before;
      function showPreview(text) {
        const title = revert ? "原文" : `${languages[target]}译文`;
        const panel = translationPreview(editor, text, title, () => {
          if (preview !== panel || !valid()) return;
          run(target, { revert, prepared: text });
        }, dismissPreview);
        preview = panel;
        placePreview();
        if (!automatic) panel.scrollIntoView({ block: "nearest" });
      }
      paint();
      try {
        let result = prepared ?? original;
        if (!revert && prepared === undefined) {
          const translated = config.provider === "local"
            ? await localTranslate(protectedText.masked, target, signal, (s) => { label.textContent = s; button.title = s; })
            : await cloudRequest({
              text: protectedText.masked, target, provider: config.provider, origin: config.origin, automatic,
              endpoint: config.endpoint, model: config.model,
            }, signal);
          if (!valid()) return;
          result = protectedText.restore(translated);
          if (automatic && result.trim() === original.trim()) return;
          if (result === original) throw new Error("译文与原文相同，请检查目标语言");
          if (automatic || needsPreview(editor, result) || original.split("\n").length !== result.split("\n").length) {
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
        if (!revert) rememberTarget(target);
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
      else run(config.target, { revert: Boolean(undo) });
    };
    select.onchange = (event) => {
      const target = select.value;
      select.value = config.target;
      if (!event.isTrusted) return;
      if (target === "settings") openSettings();
      else if (!protect(previous).hasWords) rememberTarget(target);
      else run(target);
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
    paint();
    return {
      place, paint, cancel, targetChanged,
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
    const editors = config?.enabled ? document.querySelectorAll(editorSelector) : [];
    const active = new Set();
    for (const editor of editors) {
      if (editor.parentElement.isContentEditable) continue;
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

  const configureSummary = initSummaries({ cloudRequest, openSettings, weightedLength, notify });
  const configureFilter = initSmartFilter(cloudRequest);
  const configureReading = initReadingTranslation({ cloudRequest, localTranslate, protect });

  let latestRefresh = 0;
  async function refreshConfig() {
    const refresh = ++latestRefresh;
    let next;
    try {
      next = extension ? await chrome.runtime.sendMessage({ type: "x2img-translation-config" }) : service.publicConfig(await service.load());
    } catch {
      notify("读取或加密设置失败，请检查浏览器存储权限后重试");
      return;
    }
    if (!next || refresh !== latestRefresh) return;
    const changed = config && (config.autoTranslate !== next.autoTranslate || config.provider !== next.provider || config.origin !== next.origin ||
      config.endpoint !== next.endpoint || config.model !== next.model || config.target !== next.target);
    config = next;
    configureSummary(next.summary);
    configureFilter(next.filter);
    configureReading(next.reading);
    instances.forEach((item) => changed ? item.cancel() : item.paint());
    scan();
  }

  document.addEventListener("click", (event) => {
    if (event.isTrusted && event.target.closest?.("[data-x2img-translate-settings]")) openSettings();
  }, true);
  if (!extension && typeof GM_registerMenuCommand === "function") GM_registerMenuCommand("AI 设置", openSettings);
  if (extension) {
    chrome.runtime.onMessage.addListener((message) => {
      if (message?.type === "x2img-refresh-translation") refreshConfig();
    });
  }
  window.addEventListener("focus", refreshConfig);
  document.addEventListener("focusin", (event) => {
    if (config?.enabled && event.target.matches?.(editorSelector)) scan();
  });
  const relevant = `${editorSelector}, ${tweetField}, ${toolbarSelector}, ${submitSelector}, [data-x2img-composer], [data-x2img-translation-preview]`;
  let scheduled = false;
  new MutationObserver((records) => {
    if (scheduled || !config?.enabled) return;
    const changed = records.some((record) => {
      if (record.type === "attributes") return instances.has(record.target) || record.target.matches(relevant);
      return [...record.addedNodes, ...record.removedNodes].some(
        (node) => node.matches?.(relevant) || node.querySelector?.(relevant)
      );
    });
    if (!changed) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; scan(); });
  }).observe(document.body, { childList: true, subtree: true, attributeFilter: ["contenteditable", "data-testid", "role"] });
  refreshConfig();
})();
