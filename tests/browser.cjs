// npm install --no-save --package-lock=false playwright && npx playwright install chromium
// node --test tests/browser.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright-core');

const extensionDir = path.resolve(__dirname, '../extension');
const html = `<html data-x2img-preview="1"><body><main style="padding-top:70px">
  <article data-testid="tweet">
    <div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time>today</time></a></div>
    <div data-testid="tweetText" lang="en">Test post</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article></main></body></html>`;

for (const extension of [false, true]) {
  test(extension ? 'Chrome extension' : 'userscript', async t => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      executablePath: process.env.XINK_CHROMIUM,
      args: extension ? [`--load-extension=${extensionDir}`, `--disable-extensions-except=${extensionDir}`] : [],
      viewport: { width: extension ? 375 : 980, height: 740 },
    });
    t.after(() => context.close());
    const errors = [];
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: html }) : route.abort());
    await page.goto('https://x.com/home');
    if (!extension) {
      await page.evaluate(() => {
        const store = new Map();
        window.GM_getValue = (key, fallback) => structuredClone(store.get(key) ?? fallback);
        window.GM_setValue = (key, value) => store.set(key, structuredClone(value));
      });
      await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
    }
    await page.waitForFunction(() => window.X2IMG);
    await page.evaluate(() => {
      X2IMG.saveSettings({ markRead: true, customWords: ['fixture'], filterZones: { search: false } });
      X2IMG.openSettingsPanel('data');
    });
    const panel = page.locator('#x2img-panel');
    assert.equal(await panel.locator('[data-tab]').count(), 7);
    await panel.locator('[data-clear-read]').click();
    const [download] = await Promise.all([page.waitForEvent('download'), panel.locator('[data-export]').click()]);
    const json = await readFile(await download.path(), 'utf8');
    assert.deepEqual(JSON.parse(json).settings.customWords, ['fixture']);
    assert.doesNotMatch(json, /customKey|hunyuanKey|endpoint|exceptions|temporary/);
    await panel.locator('[data-tab=reading]').click();
    await page.waitForTimeout(2150);
    assert.equal(await page.locator('[data-xink-read]').count(), 0);
    await page.keyboard.press('Escape');
    await page.locator('[data-xink-read]').waitFor();
    await page.evaluate(() => { document.querySelector('[data-testid=tweetText]').textContent = 'fixture'; });
    await page.locator('[data-x2img-folded]').waitFor({ state: 'attached' });
    await page.evaluate(() => history.pushState({}, '', '/search?q=test'));
    await page.locator('[data-x2img-folded]').waitFor({ state: 'detached' });
    for (const route of ['/alice', '/alice/status/123', '/home']) {
      await page.evaluate(url => history.pushState({}, '', url), route);
      await page.locator('[data-x2img-folded]').waitFor({ state: 'attached' });
    }
    await page.evaluate(() => {
      document.querySelector('[data-testid=tweetText]').textContent = 'New post';
      document.querySelector('time').parentElement.href = '/alice/status/456';
    });
    await page.locator('[data-x2img-summary][data-tweet-id="456"]').waitFor();
    assert.equal(await page.locator('[data-x2img-tools]').count(), 1);
    assert.deepEqual(errors, []);
  });
}
