// npm install --no-save --package-lock=false playwright && npx playwright install chromium
// node --test tests/browser.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { origin, previewContext } = require('./preview.cjs');

const html = `<html data-x2img-preview="1"><body><main style="padding-top:70px">
  <article data-testid="tweet">
    <div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time>today</time></a></div>
    <div data-testid="tweetText" lang="en">Test post</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article></main></body></html>`;

for (const extension of [false, true]) {
  test(extension ? 'Chrome extension' : 'userscript', async t => {
    const context = await previewContext(t, extension, { width: extension ? 375 : 980, height: 740 });
    const errors = [];
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: html }) : route.abort());
    const retired = { readingBand: true, spotShortcut: 'S', spotPaperLight: 'moss', spotPaperDark: 'night', spotHeight: 112, spotMix: [] };
    await page.addInitScript(values => {
      localStorage.setItem('x2img-settings-v1', JSON.stringify({ ...values, spotFollow: false, settingsShortcut: 'A' }));
    }, retired);
    await page.goto(`${origin}/home`);
    if (!extension) {
      await page.evaluate(() => {
        const store = new Map();
        window.GM_getValue = (key, fallback) => structuredClone(store.get(key) ?? fallback);
        window.GM_setValue = (key, value) => store.set(key, structuredClone(value));
        window.readingObservers = new Set();
        window.MutationObserver = class extends MutationObserver {
          observe(target, options) {
            super.observe(target, options);
            if (options.attributeFilter?.includes('data-xink-reading')) readingObservers.add(this);
          }
          disconnect() {
            super.disconnect();
            readingObservers.delete(this);
          }
        };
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
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('x2img-settings-v1'))), { settingsShortcut: 'A' });
    assert.equal(await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', {
      altKey: true, code: 'KeyS', key: 's', cancelable: true,
    }))), true);
    await page.keyboard.press('Alt+a');
    await page.locator('#x2img-panel [data-k=settingsShortcut]').selectOption('S');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Alt+s');
    await page.locator('#x2img-panel [data-k=settingsShortcut]').waitFor();
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(() => [
      X2IMG.expandFileName('{name}', { name: 'A$&{n}/\u202etest' }, 1, 2),
      X2IMG.expandFileName('{name}_{n}', { name: '🌿'.repeat(100) }, 2, 3),
      X2IMG.tweetPermalink({ url: 'https://example.org/other' }),
    ]), ['A$&{n}_test_2', '🌿'.repeat(54) + '_3', '']);
    const header = await page.evaluate(() => {
      const name = document.querySelector('[data-testid="User-Name"]');
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:flex-start;line-height:20px';
      const caret = document.createElement('button');
      caret.dataset.testid = 'caret';
      caret.style.height = '20px';
      const hint = document.createElement('div');
      hint.textContent = '翻译自 英语 显示原文';
      name.before(row, hint);
      row.append(name, caret);
      const initialTop = hint.getBoundingClientRect().top;
      X2IMG.injectAll();
      const filter = row.querySelector('[data-x2img-filter]').getBoundingClientRect();
      const result = {
        offset: hint.getBoundingClientRect().top - initialTop,
        hitHeight: filter.height,
      };
      row.replaceWith(name);
      hint.remove();
      X2IMG.injectAll();
      return result;
    });
    assert.equal(header.offset, 0, 'the filter must not push down X’s translation hint');
    assert.ok(header.hitHeight >= 34);
    assert.deepEqual(await page.evaluate(() => {
      const prefs = X2IMG.saveSettings({ markRead: 'false', unknownFlag: true, customWords: [{ toString: null }, 'fixture'] });
      return [prefs.markRead, Object.hasOwn(prefs, 'unknownFlag'), prefs.customWords];
    }), [false, false, ['fixture']]);
    await page.evaluate(() => {
      X2IMG.saveSettings({ markRead: true, customWords: ['fixture'], filterZones: { search: false } });
      X2IMG.openSettingsPanel('data');
    });
    const panel = page.locator('#x2img-panel');
    assert.equal(await panel.locator('[data-tab]').count(), 7);
    await panel.locator('[data-tab=filter]').click();
    const rules = panel.locator('[data-rule-form]');
    await rules.locator('[name=author]').fill('@alice');
    await rules.locator('[name=word]').fill('TestPost');
    await rules.locator('[name=action]').selectOption('tag');
    await rules.locator('[name=tag]').fill('Private tag');
    await rules.locator('[type=submit]').click();
    await page.locator('[data-xink-tags]').waitFor({ state: 'visible' });
    await rules.locator('[name=word]').fill('test post');
    await rules.locator('[type=submit]').click();
    await page.waitForFunction(() => CSS.highlights.get('xink-words')?.size === 1);
    assert.equal(await page.locator('[data-testid=tweetText]').textContent(), 'Test post');
    await panel.locator('[data-tab=data]').click();
    await panel.locator('[data-clear-read]').click();
    const [download] = await Promise.all([page.waitForEvent('download'), panel.locator('[data-export]').click()]);
    const json = await readFile(await download.path(), 'utf8');
    assert.deepEqual(JSON.parse(json).settings.customWords, ['fixture']);
    assert.doesNotMatch(json, /customKey|hunyuanKey|endpoint|exceptions|temporary|readingBand|spot[A-Z]/);
    const previousBackup = JSON.parse(json);
    assert.equal(previousBackup.settings.cardTemplate, 'classic');
    assert.doesNotMatch(json, /Private tag/);
    assert.equal(previousBackup.settings.rules.length, 1);
    Object.assign(previousBackup.settings, retired);
    for (const key of ['duplicateLevel', 'languageMode', 'filterLanguages', 'hideWeakReplies']) delete previousBackup.settings[key];
    delete previousBackup.settings.filterZones.replies;
    delete previousBackup.settings.rules;
    delete previousBackup.settings.cardTemplate;
    await page.evaluate(() => X2IMG.saveSettings({ cardTemplate: 'reading' }));
    page.once('dialog', dialog => dialog.accept());
    await panel.locator('input[type=file]').setInputFiles({
      name: 'previous.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(previousBackup)),
    });
    await panel.getByText('配置已导入').waitFor();
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().settingsShortcut), 'S');
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().cardTemplate), 'classic');
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().filterZones.replies), true);
    assert.equal(await page.locator('[data-xink-tags]').count(), 1);
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().rules[0].label), 'Private tag');
    await page.evaluate(() => X2IMG.saveSettings({ rules: [{ ...X2IMG.loadSettings().rules[0], label: 'Updated' }] }));
    const imported = page.waitForEvent('dialog');
    page.once('dialog', dialog => dialog.accept());
    await panel.locator('input[type=file]').setInputFiles({
      name: 'previous.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(previousBackup)),
    });
    assert.match((await imported).message(), /本机标签会保留/);
    await panel.getByText('配置已导入').waitFor();
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().rules[0].label), 'Updated');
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
    await page.evaluate(() => X2IMG.saveSettings({ uiLanguage: 'en', panelTheme: 'black' }));
    const funnel = page.getByRole('button', { name: 'Copy, export and filter' });
    assert.equal(await page.locator('[data-xink-translate]').getAttribute('aria-label'), 'Translate post');
    await funnel.click();
    const menu = page.locator('#x2img-filter-menu');
    assert.equal(await menu.evaluate(node => getComputedStyle(node).backgroundColor), 'rgb(0, 0, 0)');
    assert.doesNotMatch(await menu.innerText(), /\p{Script=Han}/u);
    await page.keyboard.press('End');
    assert.equal(await menu.locator(':focus').innerText(), 'Filter settings');
    await page.keyboard.press('Home');
    assert.equal(await menu.locator(':focus').innerText(), 'Copy and export');
    await page.keyboard.press('Escape');
    assert.ok(await funnel.evaluate(node => node === document.activeElement));
    if (extension) {
      await page.evaluate(() => document.dispatchEvent(new CustomEvent('x2img-popup-command', { detail: 0, cancelable: true })));
      assert.equal(await panel.count(), 0);
      const worker = context.serviceWorkers()[0];
      const popup = await worker.evaluate(async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const info = await chrome.tabs.sendMessage(tab.id, { type: 'x2img-menus' });
        const result = await chrome.tabs.sendMessage(tab.id, { type: 'x2img-menu', index: 0 });
        return { info, result };
      });
      assert.deepEqual(popup.info, { ready: true, lang: 'en', theme: 'black' });
      assert.equal(popup.result.ok, true);
      await panel.getByRole('tab', { name: 'General' }).waitFor();
      await page.keyboard.press('Escape');
      await page.evaluate(() => {
        navigator.clipboard.write = async ([item]) => {
          window.copiedCard = (await item.getType('image/png')).size;
        };
      });
      const copy = await worker.evaluate(async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        return chrome.tabs.sendMessage(tab.id, { type: 'x2img-menu', index: 1 });
      });
      assert.equal(copy.ok, true);
      await page.waitForFunction(() => window.copiedCard > 0);
      await page.evaluate(() => { delete navigator.clipboard.write; });
    }
    await page.evaluate(() => X2IMG.saveSettings({ uiLanguage: 'zh', panelTheme: 'light' }));
    const card = page.locator('[data-x2img-action] button').first();
    const editorDialog = page.locator('#xink-card-editor');
    await card.evaluate(node => node.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true })));
    assert.equal(await editorDialog.count(), 0);
    const downloadCard = async () => {
      const [download] = await Promise.all([
        page.waitForEvent('download'), editorDialog.locator('[data-download]').click(),
      ]);
      return readFile(await download.path());
    };
    await card.click({ button: 'right' });
    await editorDialog.locator('.preview .card').waitFor();
    assert.equal(await editorDialog.locator('[data-template]').count(), 6);
    for (const template of ['native', 'minimal', 'reading', 'text', 'gradient']) {
      await editorDialog.locator(`[data-template=${template}]`).click();
      await editorDialog.locator(`.preview .card.${template === 'text' ? 'text-only' : template}`).waitFor();
    }
    await editorDialog.locator('[name=showName]').uncheck();
    await editorDialog.locator('.preview .name').waitFor({ state: 'detached' });
    await editorDialog.locator('[name=fontSize]').evaluate(input => {
      for (let i = 16; i <= 24; i++) {
        input.value = String(i);
        input.dispatchEvent(new Event('input'));
      }
    });
    await editorDialog.locator('[data-download]:enabled').waitFor();
    assert.equal(await editorDialog.locator('.preview .text').evaluate(node => getComputedStyle(node).fontSize), '24px');
    assert.ok(await editorDialog.locator('.workspace').evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    await editorDialog.locator('[name=scale]').selectOption('3');
    const png = await downloadCard();
    assert.equal(png.readUInt32BE(16), 1800);
    assert.ok(png.readUInt32BE(20) > 100);
    await editorDialog.locator('[name=format]').selectOption('JPEG');
    await editorDialog.locator('[name=scale]').selectOption('1');
    assert.equal((await downloadCard()).readUInt16BE(0), 0xffd8);
    await page.keyboard.press('Escape');
    await editorDialog.waitFor({ state: 'detached' });
    await page.evaluate(() => {
      const photo = document.createElement('div');
      photo.dataset.testid = 'tweetPhoto';
      const image = new Image();
      const canvas = document.createElement('canvas');
      canvas.getContext('2d').fillRect(0, 0, 300, 150);
      image.src = canvas.toDataURL();
      photo.append(image);
      document.querySelector('article').append(photo);
      X2IMG.saveSettings({ cardTemplate: 'reading' });
    });
    await card.click({ modifiers: ['Shift'] });
    await editorDialog.locator('.preview .reading .media img').waitFor();
    await editorDialog.locator('[name=showAvatar]').uncheck();
    await editorDialog.locator('[data-template=native]').click();
    await editorDialog.locator('.preview .native').waitFor();
    assert.equal(await editorDialog.locator('.preview .avatar').count(), 0);
    await editorDialog.locator('[data-template=text]').click();
    await editorDialog.locator('.preview .text-only').waitFor();
    assert.equal(await editorDialog.locator('.preview img').count(), 0);
    await page.keyboard.press('Escape');
    await editorDialog.waitFor({ state: 'detached' });
    if (!extension) {
      await page.evaluate(() => {
        const request = window.GM_xmlhttpRequest;
        window.imageCalls = 0;
        window.GM_xmlhttpRequest = options => {
          if (!options.url.startsWith('https://pbs.twimg.com/')) return request(options);
          window.imageCalls++;
          if (!window.retryImages) return options.onerror();
          document.createElement('canvas').toBlob(response => options.onload({ status: 200, response }));
        };
        document.querySelector('[data-testid=tweetPhoto] img').src = 'https://pbs.twimg.com/media/test.png';
      });
      await card.click({ button: 'right' });
      const retry = editorDialog.locator('[data-retry-images]');
      await retry.waitFor();
      const attempts = await page.evaluate(() => window.imageCalls);
      assert.ok(attempts > 0);
      await editorDialog.locator('[name=fontSize]').press('ArrowRight');
      await page.waitForTimeout(220);
      assert.equal(await page.evaluate(() => window.imageCalls), attempts);
      await page.evaluate(() => { window.retryImages = true; });
      await retry.click();
      await editorDialog.locator('.preview .media img').waitFor();
      await page.keyboard.press('Escape');
      await editorDialog.waitFor({ state: 'detached' });
    }
    await page.evaluate(() => {
      document.querySelector('[data-testid=tweetPhoto]').remove();
      X2IMG.saveSettings({ cardTemplate: 'classic' });
    });
    await page.evaluate(() => {
      history.pushState({}, '', '/alice/status/456');
      const article = document.querySelector('article');
      const post = article.cloneNode(true);
      post.querySelector('[data-x2img-tools]').remove();
      post.querySelector('time').parentElement.href = '/alice/status/457';
      post.querySelector('[data-testid=tweetText]').textContent = '长文测试🌿\n'.repeat(175);
      article.after(post);
    });
    await page.locator('[data-xink-thread="456,457"]').waitFor();
    await card.hover();
    await page.mouse.down();
    await editorDialog.locator('[data-all]').waitFor();
    await page.mouse.up();
    await editorDialog.locator('[data-all]').click();
    await editorDialog.locator('.sheet').nth(1).waitFor();
    assert.equal((await editorDialog.locator('.preview .text').allTextContents()).join(''), 'New post' + '长文测试🌿\n'.repeat(175));
    const zip = await downloadCard();
    assert.equal(zip.readUInt32LE(0), 0x04034b50);
    assert.ok(zip.readUInt16LE(zip.length - 12) >= 2);
    await page.keyboard.press('Escape');
    await editorDialog.waitFor({ state: 'detached' });
    await page.evaluate(() => {
      document.querySelector('article[data-xink-post="457"]').remove();
      history.pushState({}, '', '/home');
    });
    if (extension) {
      const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
      await worker.evaluate(() => {
        self.testCalls = 0;
        self.fetch = async url => {
          if (new URL(url).hostname !== 'edge.microsoft.com') throw new Error('Unexpected provider');
          self.testCalls++;
          return Response.json([{ translations: [{ text: '扩展译文' }] }]);
        };
      });
      await card.click({ button: 'right' });
      await editorDialog.locator('[data-content=translation]').click();
      await editorDialog.locator('[data-card-generate]').evaluate(button => button.click());
      assert.equal(await worker.evaluate(() => self.testCalls), 0);
      await page.locator('[data-testid=tweetText]').evaluate(node => { node.textContent = 'Recycled post'; });
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('.status').getByText(/正文已变化/).waitFor();
      assert.equal(await worker.evaluate(() => self.testCalls), 0);
      await page.locator('[data-testid=tweetText]').evaluate(node => { node.textContent = 'New post'; });
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('.preview').getByText('扩展译文').waitFor();
      assert.equal(await worker.evaluate(() => self.testCalls), 1);
      await page.keyboard.press('Escape');
      await editorDialog.waitFor({ state: 'detached' });
      await worker.evaluate(() => {
        self.fetch = async (_url, options) => new Promise((_, reject) => {
          self.testCalls++;
          options.signal.addEventListener('abort', () => {
            self.cancelledCard = true;
            reject(options.signal.reason);
          });
        });
      });
      await page.locator('[data-testid=tweetText]').evaluate(node => { node.textContent = 'Another post'; });
      await card.click({ button: 'right' });
      await editorDialog.locator('[data-content=translation]').click();
      await editorDialog.locator('[data-card-generate]').click();
      await worker.evaluate(async () => {
        for (let i = 0; i < 100 && self.testCalls < 2; i++) await new Promise(resolve => setTimeout(resolve, 10));
      });
      assert.equal(await worker.evaluate(() => self.testCalls), 2);
      await page.keyboard.press('Escape');
      await editorDialog.waitFor({ state: 'detached' });
      assert.equal(await worker.evaluate(async () => {
        for (let i = 0; i < 100 && !self.cancelledCard; i++) await new Promise(resolve => setTimeout(resolve, 10));
        return self.cancelledCard;
      }), true);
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
    assert.match(await options.locator('[data-report]').textContent(), /API Key待验证/);
    assert.doesNotMatch(await options.locator('[data-report]').textContent(), /fixture|microsoft/);
    await options.locator('[data-models]').click();
    const items = options.locator('#model-options [role=option]');
    await items.last().click();
    assert.equal(await options.locator('#model').inputValue(), 'model-p');
    const catalog = Array.from({ length: 1000 }, (_, i) => `provider/long-name-for-a-model-${i + 1}`);
    if (extension) {
      await options.route('https://edge.microsoft.com/catalog', route => route.fulfill({ json: catalog }));
    } else {
      await page.evaluate(models => {
        const previous = window.GM_xmlhttpRequest;
        window.GM_xmlhttpRequest = request => request.url.endsWith('/catalog')
          ? request.onload({ status: 200, responseText: JSON.stringify(models) }) : previous(request);
      }, catalog);
    }
    await options.getByText('自定义模型列表路径').click();
    await options.locator('[name=modelsPath]').fill('/catalog');
    const model = options.locator('#model');
    await model.fill(catalog.at(-1));
    await options.locator('[data-models]').click();
    await options.locator('#model-options [aria-selected=true][aria-posinset="1000"]').waitFor();
    assert.ok(await items.count() <= 64);
    await model.press('ArrowDown');
    assert.equal(await model.getAttribute('aria-activedescendant'), 'model-0');
    await options.locator('#model-options').evaluate(list => { list.scrollTop = list.scrollHeight; });
    await options.locator('#model-options [aria-posinset="70"]').waitFor({ state: 'attached' });
    await options.locator('#model-options').evaluate(list => { list.scrollTop = 0; });
    await options.locator('#model-options [aria-posinset="1"]').waitFor({ state: 'attached' });
    await model.press('ArrowUp');
    assert.equal(await model.getAttribute('aria-activedescendant'), 'model-999');
    assert.ok(await items.count() <= 64);
    await model.fill('model-501');
    await items.filter({ hasText: catalog[500] }).click();
    assert.equal(await model.inputValue(), catalog[500]);
    await options.locator('[name=modelsPath]').fill('');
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
    assert.equal(await options.locator('[name=summaryMode]').inputValue(), 'points');
    if (extension) await options.locator('[data-mode=translate]').click();
    else await panel.locator('[data-tab=translate]').click();
    for (const name of ['smartReply', 'replyContext', 'backTranslate']) {
      assert.equal(await options.locator(`[name=${name}]`).isChecked(), false);
    }
    await options.locator('[name=replyProvider]').selectOption('hunyuan');
    await options.locator('[data-hunyuan]').first().waitFor();
    assert.equal(await options.locator('[name=replyContext]').isEnabled(), false);
    await options.locator('[name=replyProvider]').selectOption('');
    await options.locator('[name=provider]').selectOption('custom');
    await options.locator('[name=glossary]').fill('AI = 人工智能\nAI agent = 智能体\nC++ = 加加\nhidden = 私有术语');
    await options.locator('[name=scope]').selectOption('zh-Hans');
    await options.locator('[name=glossary]').fill('C++ = 加加语言');
    const [terms] = await Promise.all([options.waitForEvent('download'), options.locator('[data-terms-export]').click()]);
    const termsData = JSON.parse(await readFile(await terms.path(), 'utf8'));
    assert.equal(termsData.glossaries['zh-Hans'], 'C++ = 加加语言');
    assert.deepEqual(Object.keys(termsData).sort(), ['glossaries', 'glossary']);
    await options.locator('[name=glossary]').fill('wrong');
    options.once('dialog', dialog => dialog.accept());
    await options.locator('[data-terms-file]').setInputFiles({
      name: 'terms.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(termsData)),
    });
    await options.locator('output').filter({ hasText: '已导入，请保存' }).waitFor();
    assert.equal(await options.locator('[name=glossary]').inputValue(), 'C++ = 加加语言');
    assert.equal(await options.locator('[name=readingEnabled]').isChecked(), false);
    if (!extension) await panel.locator('[name=autoTranslate]').check();
    await options.locator('form footer [type=submit]').click();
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
      await panel.locator('form footer [type=submit]').click();
      await panel.locator('footer output').getByText('已保存', { exact: true }).waitFor();
      await panel.locator('.x').click();
      await preview.waitFor({ state: 'detached' });
      assert.equal(await editor.innerText(), 'hello');
      await editor.fill('');
      await editor.pressSequentially('hello');
      await preview.getByText('Translated by model-a').waitFor();
      assert.equal(await page.evaluate(() => window.translationCalls), 2);
      await preview.getByRole('button', { name: '一键填入' }).click();
      await page.getByRole('button', { name: '撤销翻译' }).waitFor();
      assert.equal(await editor.innerText(), 'Translated by model-a');
      await page.getByRole('button', { name: '撤销翻译' }).click();
      await page.waitForFunction(() => document.querySelector('[data-testid=tweetTextarea_0]').innerText === 'hello');
      await page.locator('[data-testid=tweetText]').evaluate(node => {
        node.lang = 'zh-CN';
        node.textContent = '这条贴文已经是中文';
      });
      await card.click({ button: 'right' });
      await editorDialog.locator('[data-content=translation]').click();
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('.preview .caption').waitFor();
      assert.equal(await editorDialog.locator('.preview .text').textContent(), '这条贴文已经是中文');
      assert.equal(await page.evaluate(() => window.translationCalls), 2);
      await page.keyboard.press('Escape');
      await editorDialog.waitFor({ state: 'detached' });
      await page.locator('[data-testid=tweetText]').evaluate(node => {
        node.lang = 'en';
        node.textContent = 'New post';
      });
      await card.click({ button: 'right' });
      await editorDialog.locator('[data-content=bilingual]').click();
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('.preview').getByText('Translated by model-a').waitFor();
      assert.equal(await editorDialog.locator('.preview .text').count(), 2);
      await editorDialog.locator('[data-content=translation]').click();
      await editorDialog.locator('.preview .caption').getByText('译文').waitFor();
      assert.equal(await page.evaluate(() => window.translationCalls), 3);
      await editorDialog.locator('[data-content=summary]').click();
      page.once('dialog', dialog => dialog.dismiss());
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('[data-card-generate]:enabled').waitFor();
      assert.equal(await page.evaluate(() => window.translationCalls), 3);
      page.once('dialog', dialog => dialog.accept());
      await editorDialog.locator('[data-card-generate]').click();
      await editorDialog.locator('.preview').getByText('AI 摘要').waitFor();
      const previewHeight = await editorDialog.locator('.preview .card-page').evaluate(node => node.offsetHeight);
      const summaryPng = await downloadCard();
      assert.ok(Math.abs(summaryPng.readUInt32BE(20) / 2 - previewHeight) <= 1);
      assert.equal(await page.evaluate(() => window.translationCalls), 4);
      await page.keyboard.press('Escape');
      await page.locator('[data-x2img-summary]').click();
      await page.locator('[data-x2img-result]').getByText('Translated by model-a').waitFor();
      assert.equal(await page.evaluate(() => window.translationCalls), 4);
      await page.locator('[data-x2img-summary]').click();
    } else {
      await panel.locator('.x').click();
    }
    const api = extension ? context.serviceWorkers()[0] : page;
    await api.evaluate(() => {
      self.jobs = [];
      function answer(body) {
        const job = JSON.parse(body);
        self.jobs.push(job);
        const input = job.messages[1].content;
        return { choices: [{ message: { content: input.includes('⟦') ? `译文 ${input}` : `Result ${self.jobs.length}` } }] };
      }
      if (typeof window === 'undefined') self.fetch = async (_, options) => Response.json(answer(options.body));
      else {
        const original = window.GM_xmlhttpRequest;
        window.GM_xmlhttpRequest = request => {
          if (request.method !== 'POST') return original(request);
          request.onload({ status: 200, responseText: JSON.stringify(answer(request.data)) });
        };
      }
    });
    const jobs = () => api.evaluate(() => self.jobs);
    const source = page.locator('[data-testid=tweetText]');
    const translate = page.locator('[data-xink-translate]');
    const translated = page.locator('[data-xink-translation]');
    const checkReadingObserver = async expected => {
      if (!extension) assert.equal(await page.evaluate(() => readingObservers.size), expected);
    };
    await checkReadingObserver(0);
    await source.evaluate(node => { node.textContent = 'AI agent C++'; });
    await translate.click();
    await translated.getByText('智能体 加加语言').waitFor();
    await checkReadingObserver(1);
    await source.evaluate(node => { node.textContent = 'AI agent AIs @AI #AI https://example.org/AI'; });
    await translated.waitFor({ state: 'detached' });
    await checkReadingObserver(0);
    await translate.evaluate(button => button.click());
    assert.equal((await jobs()).length, 0);
    await translate.click();
    await translated.getByText('译文 智能体 AIs @AI #AI https://example.org/AI').waitFor();
    const first = (await jobs())[0];
    assert.equal(first.messages[1].content, '⟦X0⟧ AIs ⟦X1⟧ ⟦X2⟧ ⟦X3⟧');
    assert.doesNotMatch(JSON.stringify(first), /智能体|私有术语/);
    await translate.click();
    await translated.getByText('显示译文').waitFor();
    await source.evaluate(node => {
      node.textContent = 'Only this passage should remain private';
      window.getSelection().setBaseAndExtent(node.firstChild, 5, node.firstChild, 17);
    });
    const selection = page.locator('[data-xink-selection]');
    await selection.waitFor();
    await checkReadingObserver(1);
    assert.equal((await jobs()).length, 1);
    await selection.getByText('翻译选中内容').click();
    await selection.getByText('Result 2').waitFor();
    assert.equal((await jobs())[1].messages[1].content, 'this passage');
    await page.keyboard.press('Escape');
    await selection.waitFor({ state: 'detached' });
    await checkReadingObserver(0);
    const star = page.locator('[data-x2img-summary]');
    const aiReply = page.locator('button[data-xink-reply]');
    const result = page.locator('[data-x2img-result]');
    await star.click({ button: 'right' });
    await result.locator('textarea').waitFor();
    assert.equal((await jobs()).length, 2);
    for (const mode of ['sentence', 'detailed']) {
      page.once('dialog', dialog => dialog.accept());
      await result.locator(`[data-mode=${mode}]`).click();
      await result.locator(`[data-mode=${mode}][aria-pressed=true]:enabled`).waitFor();
    }
    await result.locator('[data-mode=sentence]').click();
    await result.getByText('Result 3').waitFor();
    assert.equal((await jobs()).length, 4);
    for (const question of ['Why?', 'How?']) {
      await result.locator('textarea').fill(question);
      if (question === 'How?') await result.locator('textarea').press('Control+Enter');
      else await result.locator('[data-ask]').click();
      await result.locator('[data-output]').filter({ hasText: `问：${question}` }).waitFor();
    }
    assert.deepEqual(JSON.parse((await jobs())[5].messages[1].content).history, [['Why?', 'Result 5']]);
    await result.locator('[data-history] summary').click();
    await result.locator('[data-history] p').filter({ hasText: 'Result 5' }).waitFor();
    await result.locator('[data-tab=reply]').click();
    await result.locator('[name=tone]').selectOption('critical');
    await result.locator('[data-generate]').click();
    await result.getByText('Result 7').waitFor();
    assert.match((await jobs())[6].messages[0].content, /礼貌质疑/);
    await result.locator('[data-tab=question]').click();
    await result.getByText(/问：How/).waitFor();
    await aiReply.click();
    await result.getByText('Result 7').waitFor();
    assert.equal(await result.count(), 1);
    assert.equal((await jobs()).length, 7);
    await page.evaluate(() => {
      window.submits = 0;
      document.querySelector('[data-testid=reply]').onclick = () => {
        const dialog = document.createElement('div');
        dialog.setAttribute('role', 'dialog');
        dialog.id = 'reply-dialog';
        dialog.innerHTML = `<div data-testid="tweet" role="link">
            <div data-testid="User-Name"><span>@Alice</span><a href="/alice/status/456"><time>today</time></a></div>
            <div data-testid="tweetText"></div>
          </div>
          <div data-testid="tweetTextarea_0" contenteditable="true" style="min-height:24px"></div>
          <div data-testid="toolBar"><button data-testid="tweetButton">Reply</button></div>`;
        dialog.querySelector('[data-testid=tweetText]').textContent = document.querySelector('[data-x2img-source]').textContent;
        const editor = dialog.querySelector('[contenteditable]');
        editor.textContent = window.draft || '';
        if (window.otherPost) dialog.querySelector('a').href = '/alice/status/987';
        if (window.previewAuthor) {
          // Compact reply previews have no permalink, even if the quoted post does.
          dialog.querySelector('a').replaceWith(dialog.querySelector('time'));
          dialog.querySelector('[data-testid=User-Name] span').textContent = window.previewAuthor;
          dialog.querySelector('[data-testid=tweet]').insertAdjacentHTML('beforeend',
            '<div data-testid="quoteTweet"><a href="/other/status/987"><time>now</time></a></div>');
          // The placeholder is replaced by the controlled editor on focus.
          editor.onfocus = () => {
            const field = editor.cloneNode(false);
            field.innerHTML = '<div data-block="true"><br></div>';
            field.onpaste = event => {
              event.preventDefault();
              window.pastes++;
              field.firstChild.textContent = event.clipboardData.getData('text/plain');
            };
            editor.replaceWith(field);
          };
        }
        dialog.querySelector('button').onclick = () => window.submits++;
        document.body.append(dialog);
      };
    });
    const replyEditor = page.locator('#reply-dialog [contenteditable]');
    await result.locator('[data-fill]').click();
    await replyEditor.filter({ hasText: 'Result 7' }).waitFor();
    await page.evaluate(() => { document.querySelector('#reply-dialog').remove(); window.draft = 'Existing draft'; });
    await result.locator('[data-fill]').click();
    await page.locator('[data-x2img-notice]').filter({ hasText: '空白回复框' }).waitFor();
    assert.equal(await replyEditor.innerText(), 'Existing draft');
    await page.evaluate(() => {
      document.querySelector('#reply-dialog').remove();
      document.querySelector('[data-x2img-notice]').remove();
      window.draft = '';
      window.otherPost = true;
    });
    await result.locator('[data-fill]').click();
    await page.locator('[data-x2img-notice]').filter({ hasText: '空白回复框' }).waitFor();
    assert.equal(await replyEditor.innerText(), '');
    assert.equal(await page.evaluate(() => window.submits), 0);
    await page.evaluate(() => document.querySelector('#reply-dialog').remove());
    await page.evaluate(() => {
      history.pushState({}, '', '/alice/status/456');
      document.querySelector('main').dataset.testid = 'primaryColumn';
      document.querySelector('article').insertAdjacentHTML('afterend', `<div id="inline">
        <div data-testid="tweetTextarea_0" contenteditable="true" style="min-height:24px"></div>
        <button data-testid="tweetButtonInline">Reply</button></div>`);
    });
    await result.locator('[data-fill]').click();
    await page.locator('#inline [contenteditable]').filter({ hasText: 'Result 7' }).waitFor();
    assert.equal(await page.locator('#reply-dialog').count(), 0);
    await page.evaluate(() => document.querySelector('#inline').remove());
    await source.evaluate(node => { node.textContent = 'Recycled post'; });
    await result.waitFor({ state: 'detached' });
    await source.evaluate(node => window.getSelection().selectAllChildren(node));
    await selection.getByText('加术语').click();
    await selection.getByLabel('译词').fill('本地译词');
    await selection.locator('form').evaluate(form => form.requestSubmit());
    assert.equal(await selection.getByLabel('译词').isEnabled(), true);
    if (extension) await selection.getByLabel('译词').press('Enter');
    else await selection.getByText('保存').click();
    await selection.waitFor({ state: 'detached' });
    await translate.click();
    await translated.getByText('本地译词').waitFor();
    assert.equal((await jobs()).length, 7);

    // A short post goes straight to a single draft request, even when the
    // summary itself would have required confirmation.
    await source.evaluate(node => {
      node.lang = 'zh';
      node.textContent = '這個功能很好用';
      window.otherPost = false;
    });
    await translated.waitFor({ state: 'detached' });
    assert.equal(await aiReply.getAttribute('aria-label'), 'AI 回复');
    if (extension) {
      // Leave only a narrow gap beside X's own controls, including a nested share button.
      const fits = await aiReply.evaluate(button => {
        const bar = button.closest('[role=group]');
        bar.style.width = '236px';
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;flex:0 0 180px';
        bar.prepend(actions);
        actions.append(bar.querySelector('[data-testid=reply]'), bar.querySelector('[data-testid=share]'));
        X2IMG.injectAll();
        return bar.scrollWidth === bar.clientWidth && button.getBoundingClientRect().right <= bar.getBoundingClientRect().right;
      });
      assert.ok(fits, 'the AI reply button must stay within the mobile action bar');
    }
    await aiReply.evaluate(button => button.click());
    assert.equal(await result.count(), 0);
    await aiReply.press('Enter');
    await result.locator('[data-output]').filter({ hasText: 'Result 8' }).waitFor();
    assert.equal(await result.locator('nav').isVisible(), false);
    assert.equal(await result.locator('[name=language]').inputValue(), 'zh-Hant');
    assert.equal(await aiReply.getAttribute('aria-expanded'), 'true');
    assert.equal(await aiReply.getAttribute('aria-busy'), 'false');
    assert.equal(await replyEditor.count(), 0);
    const requests = await jobs();
    assert.equal(requests.length, 8);
    assert.match(requests[7].messages[0].content, /友好自然的繁体中文回复草稿/);
    assert.deepEqual(JSON.parse(requests[7].messages[1].content), { post: '這個功能很好用' });
    await result.locator('[name=language]').selectOption('en');
    await result.locator('[name=tone]').selectOption('witty');
    await result.locator('[data-generate]').click();
    await result.getByText('Result 9').waitFor();
    assert.match((await jobs())[8].messages[0].content, /轻松幽默的英语回复草稿/);
    await page.evaluate(() => {
      document.querySelector('[data-x2img-notice]')?.remove();
      window.pastes = 0;
      window.previewAuthor = '@other';
    });
    await result.locator('[data-fill]').click();
    await page.locator('[data-x2img-notice]').filter({ hasText: '空白回复框' }).waitFor();
    assert.equal(await replyEditor.textContent(), '');
    await page.evaluate(() => {
      document.querySelector('#reply-dialog').remove();
      document.querySelector('[data-x2img-notice]').remove();
      window.previewAuthor = '@Alice';
    });
    await result.locator('[data-fill]').click();
    await replyEditor.filter({ hasText: 'Result 9' }).waitFor();
    await result.locator('[data-fill]:enabled').waitFor();
    assert.equal(await page.locator('[data-x2img-notice]').count(), 0);
    assert.equal(await page.evaluate(() => window.pastes), 1);
    assert.equal(await page.evaluate(() => window.submits), 0);
    await page.evaluate(() => document.querySelector('#reply-dialog').remove());
    await result.locator('[data-generate]').press('Escape');
    await result.waitFor({ state: 'detached' });
    assert.ok(await aiReply.evaluate(button => document.activeElement === button));
    assert.equal(await aiReply.getAttribute('aria-expanded'), 'false');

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

test('removing a timeline cell cancels its AI reply and disabling drafts in a background tab releases the editor', async t => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: html }));
  await page.goto(`${origin}/home`);
  await page.evaluate(() => {
    const config = { enabled: true, summaryEnabled: true, endpoint: 'https://example.org/v1', model: 'fixture' };
    window.GM_getValue = (key, fallback) => key === 'x2img-translation-v1' ? config : fallback;
    window.GM_addValueChangeListener = (key, callback) => {
      if (key === 'x2img-translation-v1') window.disableDrafts = () => {
        config.enabled = false;
        callback(key, null, config, true);
      };
    };
    window.GM_xmlhttpRequest = () => {
      window.started = true;
      return { abort() { window.cancelled = true; } };
    };
    document.body.insertAdjacentHTML('beforeend', `<div role="dialog">
      <div data-testid="tweetTextarea_0" contenteditable="true">Hello</div>
      <div data-testid="toolBar"><button data-testid="tweetButton">Post</button></div></div>`);
  });
  await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
  const composer = page.locator('[data-x2img-composer]');
  await composer.waitFor();
  await page.locator('[data-xink-reply]').click();
  await page.waitForFunction(() => window.started);
  await page.evaluate(() => {
    window.cell = document.querySelector('main');
    cell.remove();
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    disableDrafts();
  });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
  assert.deepEqual(await page.evaluate(() => [!!window.cancelled, !!cell.querySelector('[data-x2img-result]')]), [true, false]);
  assert.equal(await composer.count(), 0);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await composer.count(), 0);
});

test('Hunyuan replaces the entire reply after native selection sync and supports undo', async t => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html', body: `<main><div role="dialog">
    <div data-testid="tweetTextarea_0" contenteditable="true"></div>
    <div data-testid="toolBar"><button data-testid="tweetButton">Reply</button></div>
  </div></main>` }));
  await page.goto('https://x.com/compose/post');
  const source = '我的订阅即将到期。\n可以续订吗？';
  const translation = 'My subscription is expiring.\nCan I renew it?';
  await page.evaluate(({ source, translation }) => {
    const store = new Map([['x2img-translation-v1', { provider: 'hunyuan', hunyuanKey: 'fixture' }]]);
    window.GM_getValue = (key, fallback) => store.get(key) ?? fallback;
    window.GM_setValue = (key, value) => store.set(key, value);
    window.GM_xmlhttpRequest = request => {
      window.model = JSON.parse(request.data).model;
      const choices = [{ message: { content: translation } }];
      request.onload({ status: 200, responseText: JSON.stringify({ choices }) });
    };
    const editor = document.querySelector('[contenteditable]');
    const render = text => {
      editor.replaceChildren(...text.split('\n').map(line => {
        const block = document.createElement('div');
        block.dataset.block = 'true';
        block.textContent = line;
        return block;
      }));
    };
    render(source);
    // Model a controlled editor that pastes at its last native selection.
    let allSelected = false;
    document.addEventListener('selectionchange', event => {
      if (!event.isTrusted) return;
      const selection = getSelection();
      allSelected = !selection.isCollapsed && selection.getRangeAt(0).toString() === editor.textContent;
    });
    editor.addEventListener('paste', event => {
      event.preventDefault();
      const text = event.clipboardData.getData('text/plain');
      render(allSelected ? text : editor.innerText + text);
      allSelected = false;
    });
  }, { source, translation });
  await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
  const editor = page.locator('[contenteditable]');
  await editor.press('Control+End');
  const button = page.locator('[data-x2img-composer] button');
  await button.click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  assert.equal(await page.evaluate(() => window.model), 'tencent/Hunyuan-MT-7B');
  assert.equal(await editor.innerText(), translation);
  await button.click();
  await page.getByRole('button', { name: '译成英语' }).waitFor();
  assert.equal(await editor.innerText(), source);
});
