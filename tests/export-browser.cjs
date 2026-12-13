const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");
const { origin, previewContext } = require("./preview.cjs");

const fixture = `<html data-x2img-preview="1"><body style="background:white">
  <header role="banner"><nav><a>Home</a><a>Lists</a><button data-testid="AppTabBar_More_Menu">More</button></nav></header>
  <main><article data-testid="tweet">
    <div data-testid="User-Name"><a href="/alice">Alice @alice</a><a href="/alice/status/123"><time datetime="2026-12-10">today</time></a></div>
    <div data-testid="tweetText" lang="en">Export example</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article></main></body></html>`;

// Expose only the export shadow root in temporary copies for the UI assertions.
const inspectable = script => script.replace('privateRoot.attachShadow({ mode: "closed" })', 'privateRoot.attachShadow({ mode: "open" })');
for (const extension of [false, true]) {
  test(`post export on ${extension ? "Chrome" : "userscript"}`, async t => {
    const context = await previewContext(t, extension, { width: extension ? 375 : 980, height: 740 }, async dir => {
      const script = path.join(dir, "export.js");
      await writeFile(script, inspectable(await readFile(script, "utf8")));
    });
    const legacy = {
      "xink-library-v1": { entries: { 123: { note: "private note" } }, template: "legacy template" },
      "xink-visits-v1": { enabled: true, history: { 123: { visited: 1 } } },
    };
    let worker;
    if (extension) {
      worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker", { timeout: 10000 });
      await worker.evaluate(data => chrome.storage.local.set(data), legacy);
    }
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(4000);
    await page.route("**/*", route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html", body: fixture }) : route.abort());
    await page.goto(`${origin}/home`);
    if (!extension) {
      await page.evaluate(() => {
        const data = new Map();
        window.retiredAccesses = [];
        function track(key) {
          if (["xink-library-v1", "xink-visits-v1"].includes(key)) window.retiredAccesses.push(key);
        }
        window.GM_getValue = (key, fallback) => {
          track(key);
          return structuredClone(data.get(key) ?? fallback);
        };
        window.GM_setValue = (key, value) => {
          track(key);
          data.set(key, structuredClone(value));
        };
      });
      await page.addScriptTag({ content: inspectable(await readFile(path.resolve(__dirname, "../x-to-img.user.js"), "utf8")) });
    }
    const dialog = page.locator("#xink-export");
    const menu = async () => {
      await page.locator("[data-x2img-filter]").evaluate(async button => {
        button.scrollIntoView({ block: "center" });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await page.locator("[data-x2img-filter]").click();
      assert.equal(await page.locator("[data-xink-library]").count(), 0);
      await page.locator("#x2img-filter-menu [data-xink-export]").click();
    };
    const click = name => dialog.getByRole("button", { name, exact: true }).click();
    const close = async () => { await click("关闭"); await dialog.waitFor({ state: "detached" }); };
    await page.locator("[data-x2img-filter]").waitFor();
    assert.equal(await page.locator("[data-xink-nav-library]").count(), 0);
    for (const label of ["广告", "Ad", "Promoted", "展开", "Show more", "敏感内容"]) {
      const states = await page.evaluate(async label => {
        const row = document.querySelector("article");
        const stats = () => JSON.parse(localStorage.getItem("x2img-filter-stats-v1"))?.counts?.ad || 0;
        const before = stats();
        X2IMG.saveSettings({ rules: [{ author: "alice", word: "", zone: "all", action: "tag", label, enabled: true }] });
        const states = [];
        for (let i = 0; i < 4; i++) {
          X2IMG.injectAll();
          await new Promise(resolve => requestAnimationFrame(resolve));
          const tags = row.querySelector("[data-xink-tags]");
          const post = X2IMG.parseTweet(row);
          states.push({ visible: !!tags?.offsetHeight, folded: row.hasAttribute("data-x2img-folded"),
            ad: X2IMG.isAdArticle(row), truncated: post.truncated, labelInPost: row.textContent.includes(label),
            text: post.text, stats: stats() - before });
        }
        return states;
      }, label);
      for (const state of states) assert.deepEqual(state, { visible: true, folded: false, ad: false, truncated: false,
        labelInPost: false, text: "Export example", stats: 0 }, label);
      await menu();
      assert.match(await dialog.locator("pre").textContent(), /Export example/);
      await close();
    }
    const detection = await page.evaluate(() => {
      const row = document.querySelector("article");
      const wrapper = document.createElement("div");
      wrapper.innerHTML = `<div data-xink-translation><div dir="auto">敏感内容</div></div>
        <div data-x2img-result><span>Ad</span><span>Show more</span></div>`;
      row.append(wrapper);
      X2IMG.injectAll();
      const states = [X2IMG.isAdArticle(row), X2IMG.parseTweet(row).truncated, !!row.querySelector(".x2img-age-cover")];
      const warning = document.createElement("span");
      warning.textContent = "Sensitive media";
      wrapper.append(warning);
      X2IMG.injectAll();
      states.push(warning.classList.contains("x2img-age-cover"), wrapper.classList.contains("x2img-age-cover"));
      wrapper.remove();
      return states;
    });
    assert.deepEqual(detection, [false, false, false, true, false], "only X's own warning may be hidden");
    await page.evaluate(() => X2IMG.saveSettings({ panelTheme: "black" }));
    await menu();
    assert.equal(await dialog.locator("header button").evaluate(node => node.offsetWidth), 44);
    assert.equal(await dialog.locator("div[data-theme]").evaluate(node => getComputedStyle(node).backgroundColor), "rgb(0, 0, 0)");
    assert.match(await dialog.locator("pre").innerText(), /^Alice @alice\n/);
    await dialog.getByLabel("导出格式").selectOption("json");
    const post = JSON.parse(await dialog.locator("pre").textContent());
    assert.equal(post.text, "Export example");
    assert.equal(post.note, undefined);
    await dialog.getByLabel("导出格式").selectOption("custom");
    await dialog.locator("textarea").fill("{handle} + {text}");
    const [file] = await Promise.all([page.waitForEvent("download"), click("下载")]);
    assert.equal(await readFile(await file.path(), "utf8"), "alice + Export example");
    await close();
    await menu();
    await dialog.getByLabel("导出格式").selectOption("custom");
    assert.equal(await dialog.locator("pre").textContent(), "alice + Export example");
    await close();
    await page.evaluate(() => X2IMG.openSettingsPanel("reading"));
    assert.equal(await page.locator("#x2img-panel [data-xink-library]").count(), 0);
    await page.keyboard.press("Escape");
    if (extension) {
      const after = await worker.evaluate(keys => chrome.storage.local.get(keys), Object.keys(legacy));
      assert.deepEqual(after, legacy);
    } else assert.deepEqual(await page.evaluate(() => window.retiredAccesses), []);
    assert.deepEqual(errors, []);
  });
}
