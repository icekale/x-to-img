const { test } = require("node:test");
const assert = require("node:assert/strict");
const { crc32 } = require("node:zlib");
const { cp, mkdtemp, readFile, writeFile, rm } = require("node:fs/promises");
const path = require("node:path");
const { tmpdir } = require("node:os");
const { chromium } = require("playwright-core");

const post = id => `<article data-testid="tweet">
  <div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/${id}"><time>today</time></a></div>
  <div data-testid="tweetText" lang="en">Post ${id}</div>
  <div data-testid="tweetPhoto"><img src="https://pbs.twimg.com/media/example${id}?format=png"></div>
  <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
</article>`;
const fixture = `<html data-x2img-preview="1"><body style="background:white"><main>${post(123)}${post(124)}</main></body></html>`;
const inspect = script => script.replace('container.attachShadow({ mode: "closed" })', 'container.attachShadow({ mode: "open" })');

for (const extension of [false, true]) {
  test(`post analysis and media on ${extension ? "Chrome" : "userscript"}`, async t => {
    const dir = await mkdtemp(path.join(tmpdir(), "xink-analysis-"));
    if (extension) {
      await cp(path.resolve(__dirname, "../extension"), dir, { recursive: true });
      const script = path.join(dir, "analysis.js");
      await writeFile(script, inspect(await readFile(script, "utf8")));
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
    await page.goto("https://x.com/alice/status/123");
    const api = extension ? context.serviceWorkers()[0] || await context.waitForEvent("serviceworker") : page;
    await api.evaluate(async () => {
      const data = { "x2img-translation-v1": { model: "vision", endpoint: "https://example.org/v1", summaryEnabled: true } };
      self.calls = [];
      self.mediaRequests = 0;
      const canvas = new OffscreenCanvas(32, 32);
      canvas.getContext("2d").fillRect(0, 0, 32, 32);
      const image = await canvas.convertToBlob();
      const media = () => self.multiChunk ? new Blob([image, new Uint8Array(1024 * 1024)], { type: image.type }) : image;
      function answer(body) {
        self.calls.push(JSON.parse(body));
        return { choices: [{ message: { content: `Result ${self.calls.length}` } }], usage: { total_tokens: 17 } };
      }
      if (typeof window === "undefined") {
        chrome.permissions.contains = async ({ origins }) => origins[0] === "https://example.org/*";
        self.fetch = async (url, options) => {
          if (options.body) return Response.json(answer(options.body));
          self.mediaRequests++;
          if (self.failMedia) throw new Error("offline");
          const result = new Response(media());
          if (self.largePhoto) result.headers.set("Content-Length", 8 * 1024 * 1024 + 1);
          Object.defineProperty(result, "url", { value: self.redirectPhoto ? "https://pbs.twimg.com/media/changed" : String(url) });
          return result;
        };
        await chrome.storage.local.set(data);
      } else {
        window.GM_getValue = (key, fallback) => structuredClone(data[key] ?? fallback);
        window.GM_setValue = (key, value) => { data[key] = structuredClone(value); };
        window.GM_xmlhttpRequest = req => {
          if (req.data) return req.onload({ status: 200, responseText: JSON.stringify(answer(req.data)) });
          self.mediaRequests++;
          if (self.failMedia) return req.onerror();
          if (self.largePhoto) return req.onprogress({ total: 8 * 1024 * 1024 + 1 });
          req.onload({ status: 200, response: media(), finalUrl: self.redirectPhoto ? "https://pbs.twimg.com/media/changed" : req.url });
        };
      }
    });
    if (!extension) await page.addScriptTag({ content: inspect(await readFile(path.resolve(__dirname, "../x-to-img.user.js"), "utf8")) });
    await page.locator("[data-xink-thread]").waitFor();
    assert.equal(await page.evaluate(() => "X2IMG" in window), false, "the HTML preview flag cannot enable developer controls on X");
    if (extension) {
      const denied = await page.evaluate(() => Promise.all([
        { url: "https://example.org/file" }, { url: "https://pbs.twimg.com:8080/media/image" },
        { url: "https://test@pbs.twimg.com/media/image" }, { url: "https://pbs.twimg.com/media/image", xinkLimit: 81 * 1024 * 1024 },
      ].map(options => new Promise(resolve => {
        GM_xmlhttpRequest({ ...options, timeout: 1000, onerror: resolve, ontimeout: () => resolve("timeout"), onload: () => resolve("loaded") });
      }))));
      assert.deepEqual(denied, Array(4).fill("blocked-url"));
    }
    await page.locator("[data-x2img-download] button").first().evaluate(button => button.click());
    assert.equal(await api.evaluate(() => self.mediaRequests), 0);
    const editor = page.locator("#xink-card-editor");
    await api.evaluate(() => { self.largePhoto = true; });
    await page.locator("[data-x2img-action] button").first().click({ button: "right" });
    await editor.locator("[data-retry-images]").waitFor();
    assert.equal(await api.evaluate(() => self.mediaRequests), 1);
    await api.evaluate(() => { self.largePhoto = false; self.redirectPhoto = true; });
    await editor.locator("[data-retry-images]").click();
    await editor.locator("[data-retry-images]").waitFor();
    assert.equal(await api.evaluate(() => self.mediaRequests), 2);
    await api.evaluate(() => { self.redirectPhoto = false; });
    await editor.locator("[data-retry-images]").click();
    await editor.locator(".preview .media img").waitFor();
    assert.equal(await api.evaluate(() => self.mediaRequests), 3);
    await editor.locator("[data-template=native]").click();
    await editor.locator(".preview .native").waitFor();
    assert.equal(await api.evaluate(() => self.mediaRequests), 3);
    await page.keyboard.press("Escape");
    await editor.waitFor({ state: "detached" });
    await page.locator("[data-x2img-filter]").first().click();
    await page.locator("[data-xink-analyze]").click();
    const dialog = page.locator("#xink-analysis");
    await dialog.getByText(/example.org/).waitFor();
    const calls = () => api.evaluate(() => self.calls);
    const send = dialog.getByText("发送并分析");
    await send.evaluate(button => button.click());
    assert.equal((await calls()).length, 0);
    await send.click();
    await dialog.getByText("Result 1").waitFor();
    assert.match((await calls())[0].messages[1].content[0].image_url.url, /^data:image\/jpeg;base64,/);
    assert.doesNotMatch(JSON.stringify(await calls()), /pbs.twimg|Post 123/);
    await dialog.getByLabel("分析方式").selectOption("image-analysis");
    await send.click();
    await dialog.getByText("Result 2").waitFor();
    await dialog.getByLabel("分析对象").selectOption("thread");
    page.once("dialog", confirm => confirm.dismiss());
    await send.click();
    await send.waitFor();
    assert.equal((await calls()).length, 2);
    page.once("dialog", confirm => confirm.accept());
    await send.click();
    await dialog.getByText("Result 3").waitFor();
    assert.deepEqual(JSON.parse((await calls())[2].messages[1].content).map(p => p.text), ["Post 123", "Post 124"]);
    assert.ok(await dialog.evaluate(node => node.scrollWidth <= node.clientWidth));
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    await page.locator("[data-x2img-filter]").first().click();
    await page.locator("#x2img-filter-menu").getByText("媒体管理").click();
    const media = page.locator("#xink-media");
    await media.getByLabel("全选本页").check();
    await media.getByText("已选 2 项").waitFor();
    assert.ok(await media.evaluate(node => node.scrollWidth <= node.clientWidth));
    await api.evaluate(() => { self.multiChunk = true; });
    const [archive] = await Promise.all([page.waitForEvent("download", { timeout: 6000 }), media.getByText("下载选中项 ZIP").click()]);
    const bytes = await readFile(await archive.path());
    let offset = 0;
    for (let i = 0; i < 2; i++) {
      assert.equal(bytes.readUInt32LE(offset), 0x04034b50);
      const size = bytes.readUInt32LE(offset + 18);
      const start = offset + 30 + bytes.readUInt16LE(offset + 26);
      assert.ok(size > 1024 * 1024);
      assert.equal(bytes.readUInt32LE(offset + 14), crc32(bytes.subarray(start, start + size)));
      offset = start + size;
    }
    assert.equal(bytes.readUInt32LE(offset), 0x02014b50);
    assert.equal(bytes.readUInt16LE(bytes.length - 12), 2);
    await media.getByText("已交给浏览器").waitFor();
    await media.getByText("清除已交付").click();
    await api.evaluate(() => { self.failMedia = true; });
    await media.locator(".grid input").first().check();
    await media.getByText("逐项下载", { exact: true }).click();
    await media.getByText(/下载失败/).waitFor();
    await api.evaluate(() => { self.failMedia = false; });
    await media.getByText("重试", { exact: true }).click();
    await media.getByText("已交给浏览器").waitFor();
    await page.keyboard.press("Escape");
    await media.waitFor({ state: "detached" });
    assert.deepEqual(errors, []);
  });
}
