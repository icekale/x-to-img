const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');
const extensionDir = path.resolve(__dirname, '../extension');
const settings = {
  provider: 'custom', model: 'test', endpoint: 'https://example.org/v1', fallbackProviders: ['edge'],
  paragraphMode: true, cacheDays: 7, cacheEpoch: 'fixture', readingTarget: 'zh-Hans',
};
const html = `<html data-x2img-preview="1"><body><main style="padding-top:70px">
  <article data-testid="tweet">
    <div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time>today</time></a></div>
    <div data-testid="tweetText" lang="en">First paragraph\n\nSecond paragraph ${'long text '.repeat(30)}</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article></main></body></html>`;

for (const extension of [false, true]) {
  test(`reading controls, per-author override, on-demand paragraphs, fallback and persistent cache (${extension ? 'MV3' : 'GM'})`, async t => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium', executablePath: process.env.XINK_CHROMIUM,
      args: extension ? [`--load-extension=${extensionDir}`, `--disable-extensions-except=${extensionDir}`] : [],
      viewport: { width: 375, height: 740 },
    });
    t.after(() => context.close());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(5000);
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : route.abort());
    const worker = extension && (context.serviceWorkers()[0] || await context.waitForEvent('serviceworker'));
    if (extension) {
      await worker.evaluate(async config => {
        await chrome.storage.local.set({ 'x2img-translation-v1': config });
        chrome.permissions.contains = async () => true;
        self.jobs = [];
        self.fetch = async (url, options) => {
          const body = JSON.parse(options.body);
          self.jobs.push(body);
          return body.messages ? new Response('', { status: 429 }) : Response.json([{ translations: [{ text: body[0].startsWith('GPT') ? body[0] : `译文 ${body[0]}` }] }]);
        };
      }, settings);
    } else {
      await page.addInitScript(config => {
        window.GM_info = { isIncognito: false };
        window.GM_getValue = (key, fallback) => JSON.parse(sessionStorage.getItem(key)) ?? fallback;
        window.GM_setValue = (key, value) => sessionStorage.setItem(key, JSON.stringify(value));
        if (!sessionStorage.getItem('x2img-translation-v1')) GM_setValue('x2img-translation-v1', config);
        window.jobs = GM_getValue('jobs', []);
        window.GM_xmlhttpRequest = req => {
          const body = JSON.parse(req.data);
          jobs.push(body);
          GM_setValue('jobs', jobs);
          req.onload({ status: body.messages ? 429 : 200, responseText: JSON.stringify([{ translations: [{ text: body[0].startsWith('GPT') ? body[0] : `译文 ${body[0]}` }] }]) });
        };
      }, settings);
    }
    const jobs = () => (worker || page).evaluate(() => self.jobs);
    const open = async () => {
      await page.goto('https://x.com/home');
      if (!extension) await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
      await page.locator('[data-xink-translate]').waitFor({ state: 'attached' });
    };
    await open();
    const panel = page.locator('[data-xink-translation]');
    await page.locator('[data-xink-translate]').click();
    await panel.getByText('译文 First paragraph').waitFor();
    assert.equal((await jobs()).length, 2);
    await panel.getByText(/备用 Microsoft Edge/).waitFor();
    await panel.locator('[data-untranslated]').waitFor();
    assert.match(await panel.locator('[data-untranslated]').innerText(), /Second paragraph/);
    await panel.getByText(/翻译下一段/).click();
    await panel.getByText(/译文 Second paragraph/).waitFor();
    assert.equal((await jobs()).length, 4);
    await panel.getByRole('button', { name: '双语对照与翻译源' }).click();
    await panel.getByText('仅译文', { exact: true }).click();
    assert.equal(await panel.locator('[data-original]').first().isVisible(), false);
    await panel.getByText('第 1 段 · 原文').click();
    assert.equal(await panel.locator('[data-original]').first().isVisible(), true);
    await panel.getByText('显示原文', { exact: true }).click();
    assert.equal(await page.locator('[data-testid=tweetText]').isVisible(), true);
    await panel.getByText('显示译文', { exact: true }).click();
    await panel.locator('select').selectOption('custom');
    await panel.getByText('切换', { exact: true }).click();
    await panel.getByText('译文 First paragraph').waitFor();
    assert.equal((await jobs()).length, 6);
    await page.locator('article [data-x2img-filter]').first().click();
    await page.locator('[data-xink-author-prefs]').click();
    await page.locator('dialog[open]').waitFor();
    const session = await context.newCDPSession(page);
    const { root } = await session.send('DOM.getDocument', { depth: -1, pierce: true });
    const findForm = node => node.nodeName === 'FORM' ? node : [...node.children || [], ...node.shadowRoots || []].map(findForm).find(Boolean);
    const form = findForm(root);
    const { object } = await session.send('DOM.resolveNode', { nodeId: form.nodeId });
    await session.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: `function() {
      this.elements.mode.value = 'always';
      this.elements.provider.value = 'edge';
      this.querySelector('footer button:last-child').focus();
    }` });
    await page.keyboard.press('Enter');
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
    const stored = await (worker || page).evaluate(async () => typeof GM_getValue === 'function'
      ? GM_getValue('x2img-translation-v1') : (await chrome.storage.local.get('x2img-translation-v1'))['x2img-translation-v1']);
    assert.equal(stored.readingAuthors?.alice?.mode, 'always');
    assert.equal(stored.readingAuthors.alice.provider, 'edge');
    await panel.getByText('译文 First paragraph').waitFor();
    await open();
    await panel.getByText('译文 First paragraph').waitFor();
    assert.equal((await jobs()).length, 6);
    await panel.getByText('重新翻译').click();
    await panel.getByText('译文 First paragraph').waitFor();
    assert.equal((await jobs()).length, 7);
    const source = page.locator('[data-testid=tweetText]');
    await source.evaluate(node => { node.textContent = 'GPT-5\n\n' + 'Long paragraph '.repeat(25); });
    await page.locator('[data-xink-translate]').click();
    await panel.getByText(/翻译下一段/).waitFor();
    await panel.getByText(/翻译下一段/).click();
    await panel.getByText(/译文 Long paragraph/).waitFor();
    await source.evaluate(node => { node.textContent = 'Short list\n\nOne\nTwo\nThree'; });
    await page.locator('[data-xink-translate]').click();
    await panel.getByText(/译文 Short list/).waitFor();
    assert.equal(await panel.locator('[data-untranslated]').count(), 0);
    await (worker || page).evaluate(async () => {
      const key = 'x2img-translation-v1';
      const data = typeof GM_getValue === 'function' ? GM_getValue(key) : (await chrome.storage.local.get(key))[key];
      data.manualTranslation = false;
      if (typeof GM_setValue === 'function') GM_setValue(key, data);
      else await chrome.storage.local.set({ [key]: data });
    });
    await open();
    await panel.getByText('译文 First paragraph').waitFor();
    const before = (await jobs()).length;
    await panel.getByText('重新翻译').click();
    await panel.getByText('译文 First paragraph').waitFor();
    assert.equal((await jobs()).length, before + 1);
    await panel.getByRole('button', { name: '双语对照与翻译源' }).click();
    await panel.locator('select').selectOption('custom');
    await panel.getByText('切换', { exact: true }).click();
    await panel.getByText(/备用 Microsoft Edge/).waitFor();
    assert.equal((await jobs()).length, before + 3);
    assert.deepEqual(errors, []);
  });
}
