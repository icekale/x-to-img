const { test } = require("node:test");
const assert = require("node:assert/strict");
const { cp, mkdtemp, readFile, writeFile, rm } = require("node:fs/promises");
const path = require("node:path");
const { tmpdir } = require("node:os");
const { chromium } = require("playwright-core");

const fixture = `<html data-x2img-preview="1"><body style="background:white">
  <header role="banner"><nav><a>Home</a><a>Lists</a><button data-testid="AppTabBar_More_Menu">More</button></nav></header>
  <main><article data-testid="tweet">
    <div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time datetime="2026-12-10">today</time></a></div>
    <div data-testid="tweetText" lang="en">Library example</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article></main></body></html>`;

// Expose only the library shadow root in temporary copies for the UI assertions.
const inspectable = script => script.replace('privateRoot.attachShadow({ mode: "closed" })', 'privateRoot.attachShadow({ mode: "open" })');
for (const extension of [false, true]) {
  test(`library on ${extension ? "Chrome" : "userscript"}`, async t => {
    const dir = await mkdtemp(path.join(tmpdir(), "xink-lib-"));
    if (extension) {
      await cp(path.resolve(__dirname, "../extension"), dir, { recursive: true });
      const script = path.join(dir, "library.js");
      await writeFile(script, inspectable(await readFile(script, "utf8")));
    }
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium", executablePath: process.env.XINK_CHROMIUM,
      args: extension ? [`--load-extension=${dir}`, `--disable-extensions-except=${dir}`] : [],
      viewport: { width: extension ? 375 : 980, height: 740 },
    });
    t.after(async () => {
      await context.close();
      await rm(dir, { force: true, recursive: true });
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(4000);
    await page.route("**/*", route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: "text/html", body: fixture }) : route.abort());
    await page.goto("https://x.com/home");
    if (!extension) {
      await page.evaluate(() => {
        const data = new Map();
        window.GM_getValue = (key, fallback) => structuredClone(data.get(key) ?? fallback);
        window.GM_setValue = (key, value) => data.set(key, structuredClone(value));
      });
      await page.addScriptTag({ content: inspectable(await readFile(path.resolve(__dirname, "../x-to-img.user.js"), "utf8")) });
    }
    const dialog = page.locator("#xink-library");
    const menu = async action => {
      await page.locator("[data-x2img-filter]").evaluate(async button => {
        button.scrollIntoView({ block: "center" });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await page.locator("[data-x2img-filter]").click();
      await page.locator(`#x2img-filter-menu [data-xink-library=${action}]`).click();
    };
    const click = name => dialog.getByRole("button", { name, exact: true }).click();
    const close = async () => { await click("关闭"); await dialog.waitFor({ state: "detached" }); };
    const nav = page.locator("[data-xink-nav-library]");
    await nav.waitFor();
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
        labelInPost: false, text: "Library example", stats: 0 }, label);
      await menu("save");
      await click("保存");
      await dialog.getByText("已保存到阅读库").waitFor();
      await click("Library example");
      assert.equal(await dialog.locator("pre").first().textContent(), "Library example");
      await close();
    }
    await page.evaluate(() => X2IMG.saveSettings({ rules: [] }));
    await page.keyboard.press("Alt+s");
    await page.locator("#x2img-spot").waitFor({ state: "attached" });
    await menu("save");
    await dialog.getByLabel("分组").pressSequentially("2024 jk fix");
    assert.equal(await dialog.getByLabel("分组").inputValue(), "2024 jk fix");
    await dialog.getByLabel("分组").fill("Research");
    await dialog.getByLabel(/标签/).fill("AI,tools");
    await dialog.getByLabel("个人备注").fill("private library note");
    await click("保存");
    await dialog.getByText("已保存到阅读库").waitFor();
    await dialog.getByRole("searchbox").fill("notfound");
    await dialog.getByText("没有匹配的记录").waitFor();
    await dialog.getByRole("searchbox").fill("private");
    await click("复制与导出");
    await dialog.getByLabel("导出格式").selectOption("json");
    assert.doesNotMatch(await dialog.locator("pre").textContent(), /private library note|Research/);
    await dialog.getByLabel(/包含个人备注/).check();
    assert.match(await dialog.locator("pre").textContent(), /private library note/);
    await dialog.getByLabel("导出格式").selectOption("custom");
    await dialog.locator("textarea").fill("{handle} + {text}");
    assert.equal(await dialog.locator("pre").textContent(), "alice + Library example");
    await close();
    await page.keyboard.press("Alt+s");
    await menu("later");
    await page.getByText(/已加入稍后阅读/).waitFor();
    await nav.click();
    await click("稍后阅读");
    await click("Library example");
    await dialog.getByText("private library note").waitFor();
    await click("返回");
    await dialog.getByLabel("更改阅读状态").selectOption("archived");
    await dialog.getByText(/已归档 · /).waitFor();
    const [backup] = await Promise.all([page.waitForEvent("download"), click("导出阅读库")]);
    const json = JSON.parse(await readFile(await backup.path(), "utf8"));
    assert.equal(json.entries.length, 1);
    assert.equal(json.entries[0].note, "private library note");
    assert.equal(json.entries[0].status, "archived");
    assert.equal(json.history, undefined);
    await click("编辑");
    page.once("dialog", popup => popup.accept());
    await click("删除记录");
    await dialog.getByText(/从贴文的漏斗菜单/).waitFor();
    page.once("dialog", popup => popup.accept());
    await dialog.locator('input[type="file"]').setInputFiles({
      name: "library.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(json)),
    });
    await dialog.getByText("已导入 1 条").waitFor();
    await click("Library example");
    await dialog.getByText("private library note").waitFor();
    await click("返回");
    await click("阅读历史");
    assert.equal(await dialog.getByLabel("记录贴文详情").isChecked(), false);
    page.once("dialog", popup => popup.dismiss());
    await dialog.getByLabel("保留时间").selectOption("7");
    assert.equal(await dialog.getByLabel("保留时间").inputValue(), "30");
    await dialog.getByLabel("记录贴文详情").check();
    await dialog.locator("main:not([inert])").waitFor();
    await close();
    await page.evaluate(() => history.pushState({}, "", "/alice/status/123"));
    await page.waitForTimeout(800);
    await nav.click();
    await click("阅读历史");
    await dialog.getByRole("searchbox").fill("@alice");
    await click("Library example");
    await click("返回");
    page.once("dialog", popup => popup.accept());
    await click("清空历史");
    await dialog.getByText("暂无阅读历史").waitFor();
    await dialog.getByLabel("记录贴文详情").uncheck();
    await dialog.locator("main:not([inert])").waitFor();
    await close();
    await menu("export");
    await dialog.getByLabel("导出格式").selectOption("markdown");
    assert.match(await dialog.locator("pre").textContent(), /https:\/\/x.com\/alice\/status\/123/);
    await close();
    await page.evaluate(() => {
      history.pushState({}, "", "/home");
      document.querySelector("time").parentElement.href = "/alice/status/789";
      document.querySelector("[data-testid=tweetText]").textContent = "Long post. ".repeat(1200);
    });
    await page.locator('[data-x2img-summary][data-tweet-id="789"]').waitFor();
    await menu("later");
    await page.waitForTimeout(150);
    await nav.click();
    await click("稍后阅读");
    await dialog.getByRole("button", { name: /^Long post/ }).click();
    await dialog.locator("section").evaluate(el => { el.scrollTop = 500; });
    await close();
    await nav.click();
    await click("稍后阅读");
    await dialog.getByRole("button", { name: /^Long post/ }).click();
    assert.ok(Math.abs(await dialog.locator("section").evaluate(el => el.scrollTop) - 500) < 3);
    await close();
    assert.deepEqual(errors, []);
  });
}
