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
        // Expose the otherwise closed userscript settings form only in this fixture.
        const attach = Element.prototype.attachShadow;
        Element.prototype.attachShadow = function(options) {
          return attach.call(this, this.dataset.x2imgAiSettings ? { mode: 'open' } : options);
        };
        window.GM_xmlhttpRequest = request => {
          if (request.method === 'POST') {
            const { model } = JSON.parse(request.data);
            window.translationCalls = (window.translationCalls || 0) + 1;
            const choices = [{ message: { content: `Translated by ${model}` } }];
            request.onload({ status: 200, responseText: JSON.stringify({ choices }) });
            return;
          }
          const valid = request.url === 'https://edge.microsoft.com/v1/models' && request.headers.Authorization === 'Bearer fixture';
          const data = Array.from('abcdefghijklmnop', suffix => ({ id: `model-${suffix}` }));
          request.onload({ status: valid ? 200 : 401, responseText: JSON.stringify({ data }) });
        };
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
    await page.locator('[data-x2img-tools]').evaluate(node => node.remove());
    await page.locator('[data-x2img-action] button').waitFor();
    assert.equal(await page.locator('[data-x2img-tools]').count(), 1);
    await page.evaluate(async () => {
      const list = document.createElement('section');
      document.body.append(list);
      const template = document.querySelector('article').cloneNode(true);
      template.querySelector('[data-x2img-tools]').remove();
      for (let round = 0; round < 8; round++) {
        const batch = Array.from({ length: 25 }, (_, i) => {
          const row = template.cloneNode(true);
          row.querySelector('time').parentElement.href = `/alice/status/${1000 + round * 25 + i}`;
          return row;
        });
        list.replaceChildren(...batch);
        await new Promise(resolve => setTimeout(resolve, 160));
      }
      list.remove();
    });
    assert.equal(await page.locator('[data-x2img-tools]').count(), 1);
    for (const theme of ['dim', 'black', 'light']) {
      await page.evaluate(theme => {
        X2IMG.saveSettings({ panelTheme: theme });
        X2IMG.openSettingsPanel('ai');
      }, theme);
      assert.equal(await panel.getAttribute('data-theme'), theme);
      assert.ok(await panel.evaluate(node => node.scrollWidth <= node.clientWidth));
      await page.keyboard.press('Escape');
    }
    const openAI = async () => {
      await page.evaluate(() => X2IMG.openSettingsPanel('ai'));
      if (!extension) return page;
      const [options] = await Promise.all([context.waitForEvent('page'), panel.locator('[data-service=ai] button').click()]);
      options.setDefaultTimeout(5000);
      options.on('pageerror', error => errors.push(error.message));
      await options.route('https://edge.microsoft.com/v1/models', route => {
        const valid = route.request().headers().authorization === 'Bearer fixture';
        const models = Array.from('abcdefghijklmnop', suffix => `model-${suffix}`);
        return route.fulfill({ status: valid ? 200 : 401, json: { models } });
      });
      return options;
    };
    let options = await openAI();
    await options.locator('[name=customKey]').fill('fixture');
    await options.locator('[name=endpoint]').pressSequentially('https://edge.microsoft.com/v1/models');
    await options.locator('[data-diagnose]').click();
    await options.locator('[data-report]').getByText(/16 个模型/).waitFor();
    assert.doesNotMatch(await options.locator('[data-report]').textContent(), /fixture|microsoft/);
    await options.locator('[data-models]').click();
    const items = options.locator('#model-options [role=option]');
    await items.last().click();
    assert.equal(await options.locator('#model').inputValue(), 'model-p');
    await options.locator('[name=endpoint]').fill('https://edge.microsoft.com/v1');
    assert.equal(await options.locator('[name=customKey]').inputValue(), '');
    await options.locator('[name=customKey]').fill('fixture');
    await options.locator('[data-models]').click();
    await items.first().waitFor();
    await options.locator('#model').click();
    await items.first().click();
    assert.equal(await options.locator('#model').inputValue(), 'model-a');
    await options.locator('#model').fill('model-a');
    await options.locator('#model').press('Enter');
    await options.locator('[data-add]').click();
    await options.locator('[name=profileName]').fill('Fast');
    await options.locator('[name=endpoint]').fill('https://edge.microsoft.com/v1');
    await options.locator('#model').fill('other');
    await options.locator('[name=route-translation]').selectOption({ label: 'Fast' });
    if (!extension) {
      await panel.locator('[data-tab=translate]').click();
      await panel.locator('[name=provider]').selectOption('custom');
      await panel.locator('[name=autoTranslate]').check();
    }
    await options.locator('form [type=submit]').click();
    await options.locator('footer output').getByText('已保存', { exact: true }).waitFor();
    if (extension) await options.close();
    if (!extension) {
      await panel.locator('.x').click();
      await page.evaluate(() => {
        const dialog = document.createElement('div');
        dialog.setAttribute('role', 'dialog');
        dialog.innerHTML = `<div data-testid="tweetTextarea_0" contenteditable="true"></div>
          <div data-testid="toolBar"><button data-testid="tweetButton">Post</button></div>`;
        document.body.append(dialog);
      });
      const editor = page.locator('[data-testid=tweetTextarea_0]');
      const preview = page.locator('[data-x2img-translation-preview]');
      await page.locator('[data-x2img-composer]').waitFor();
      for (let attempt = 0; attempt < 2; attempt++) {
        await editor.fill('');
        await editor.pressSequentially('hello');
        await preview.getByText('Translated by other').waitFor();
      }
      assert.equal(await page.evaluate(() => window.translationCalls), 1);
      await openAI();
      await panel.locator('[name=route-translation]').selectOption('default');
      await panel.locator('form [type=submit]').click();
      await panel.locator('footer output').getByText('已保存', { exact: true }).waitFor();
      await panel.locator('.x').click();
      await preview.waitFor({ state: 'detached' });
      assert.equal(await editor.innerText(), 'hello');
      await editor.fill('');
      await editor.pressSequentially('hello');
      await preview.getByText('Translated by model-a').waitFor();
      assert.equal(await page.evaluate(() => window.translationCalls), 2);
    }
    options = await openAI();
    assert.equal(await options.locator('#model').inputValue(), 'model-a');
    assert.equal(await options.locator('[name=customKey]').inputValue(), '');
    assert.equal(await options.locator('[data-recent] button').first().textContent(), 'model-a');
    assert.equal(await options.locator('[name=route-translation] option:checked').textContent(), extension ? 'Fast' : 'Default');
    await options.locator('[data-models]').click();
    await options.locator('#model-options [role=option]').first().waitFor();
    await options.locator('[name=endpoint]').fill('https://edge.microsoft.com/another/v1');
    assert.equal(await options.locator('[name=customKey]').getAttribute('placeholder'), '');
    for (const action of ['switch', 'add']) {
      await options.locator('[name=customKey]').fill('fixture');
      await options.locator('[name=endpoint]').evaluate(input => { input.value += '/changed'; });
      if (action === 'switch') await options.locator('[name=profile]').selectOption({ label: 'Fast' });
      else await options.locator('[data-add]').click();
      assert.match(await options.locator('footer output').textContent(), /地址已变化/);
      assert.equal(await options.locator('[name=profile]').inputValue(), 'default');
      assert.equal(await options.locator('[name=customKey]').inputValue(), '');
    }
    assert.deepEqual(errors, []);
  });
}
