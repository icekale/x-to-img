const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');

const extensionDir = path.resolve(__dirname, '../extension');
const original = 'The researchers published their experimental results after reviewing the last batch of samples.';
const posts = [
  ['alice', 'en', 'Big launch'], ['bob', 'zh-Hans', '新产品发布'], ['alice', 'en', 'Launch notes'],
  ['carol', 'und', '🔥🔥🔥'], ['dave', 'en', 'Follow me!'], ['alice', 'en', 'Great post!'],
  ['erin', 'en', original], ['finn', 'en', original.replace('last', 'final')],
];
const html = `<html data-x2img-preview="1"><meta charset="utf-8"><body><main>${posts.map(([author, lang, body], i) => `
  <article id="post${i}" data-testid="tweet">
    <div data-testid="User-Name"><a href="/${author}">${author}</a><a href="/${author}/status/${i + 100}"><time>today</time></a></div>
    <div data-testid="tweetText" lang="${lang}">${body}</div>
    <div role="group" style="display:flex"><button data-testid="reply">Reply</button><button data-testid="share">Share</button></div>
  </article>`).join('')}</main></body></html>`;

for (const extension of [false, true]) {
  test(`timeline filters, preview and recovery on ${extension ? 'Chrome' : 'userscript'}`, async t => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium', executablePath: process.env.XINK_CHROMIUM,
      args: extension ? [`--load-extension=${extensionDir}`, `--disable-extensions-except=${extensionDir}`] : [],
      viewport: { width: 375, height: 780 },
    });
    t.after(() => context.close());
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: html }) : route.abort());
    await page.goto('https://x.com/alice/status/100');
    if (!extension) await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
    await page.waitForFunction(() => window.X2IMG);
    const folded = () => page.locator('article[data-x2img-folded]').evaluateAll(nodes => nodes.map(n => n.id));
    const apply = settings => page.evaluate(next => {
      X2IMG.saveSettings(next);
      X2IMG.injectAll();
    }, settings);
    await apply({ hideAdult: false });
    assert.deepEqual(await folded(), []);
    await page.evaluate(() => X2IMG.openSettingsPanel('filter'));
    const panel = page.locator('#x2img-panel');
    const form = panel.locator('[data-rule-form]');
    const preview = panel.locator('[data-rule-preview]');
    await form.locator('[name=action]').selectOption('fold');
    await form.locator('[name=author]').fill('@alice');
    await form.locator('[name=word]').fill('launch');
    await form.locator('[name=second]').fill('big');
    await form.locator('[name=preview]').click();
    assert.match(await preview.innerText(), /命中 1 条/);
    await form.locator('[name=mode]').selectOption('any');
    await form.locator('[name=language]').selectOption('zh');
    await form.locator('[name=exclude]').fill('notes');
    await form.locator('[name=preview]').click();
    assert.match(await preview.innerText(), /命中 3 条/);
    assert.deepEqual(await folded(), []);
    assert.equal(await page.evaluate(() => localStorage.getItem('x2img-filter-stats-v1')), null);
    await form.locator('[type=submit]').click();
    await panel.getByText('今日命中 3 · 误判放行 0').waitFor();
    await page.keyboard.press('Escape');
    assert.deepEqual(await folded(), ['post0', 'post1', 'post5']);
    const [saved] = await page.evaluate(() => X2IMG.loadSettings().rules);
    const overlapping = { ...saved, mode: 'all', author: 'alice', second: '', language: '' };
    await apply({ rules: [saved, overlapping] });
    await page.locator('#post0').getByText('误判').click();
    await page.waitForFunction(() => !document.querySelector('#post0[data-x2img-folded]'));
    await page.evaluate(() => { X2IMG.injectAll(); X2IMG.openSettingsPanel('filter'); });
    await panel.getByText('今日命中 3 · 误判放行 1').waitFor();
    await panel.getByText('今日命中 1 · 误判放行 1').waitFor();
    await panel.locator('[data-tab=data]').click();
    assert.match(await panel.locator('[data-stats]').innerText(), /今日过滤 3 条 · 时间线规则 3（放行 1）/);
    await panel.locator('[data-tab=filter]').click();
    await panel.locator('[data-k=languageMode]').selectOption('only');
    await panel.locator('[data-k=lang-en]').check();
    await page.keyboard.press('Escape');
    await apply({ rules: [], exceptions: [] });
    assert.deepEqual(await folded(), ['post1']);
    await page.evaluate(() => {
      for (const [i, code] of ['qht', 'qst', 'qam', 'qct'].entries()) document.querySelector(`#post${i + 2} [lang]`).lang = code;
      X2IMG.injectAll();
    });
    assert.deepEqual(await folded(), ['post1']);
    await page.locator('#post1 [lang]').evaluate(node => node.lang = 'en');
    await page.waitForFunction(() => !document.querySelector('article[data-x2img-folded]'));
    await apply({ languageMode: 'off', rules: [{ ...saved, action: 'highlight', word: 'missing' }] });
    assert.equal(await page.evaluate(() => CSS.highlights.get('xink-words')?.size), 1);
    await apply({ rules: [], hideWeakReplies: true });
    assert.deepEqual(await folded(), ['post3', 'post4']);
    await page.evaluate(() => {
      history.pushState({}, '', '/i/status/100');
      const poll = document.createElement('div');
      poll.dataset.testid = 'cardPoll';
      document.querySelector('#post4').append(poll);
      X2IMG.injectAll();
    });
    assert.deepEqual(await folded(), ['post3']);
    await apply({ filterZones: { replies: false } });
    assert.deepEqual(await folded(), []);
    await apply({ filterZones: {}, hideWeakReplies: false, hideDuplicates: true, duplicateLevel: 'exact' });
    assert.deepEqual(await folded(), []);
    await apply({ duplicateLevel: 'broad' });
    assert.deepEqual(await folded(), ['post7']);
    const mute = { list: 'blockedHandles', value: 'bob', until: Date.now() + 3600000 };
    await apply({ hideDuplicates: false, temporary: [mute] });
    await page.evaluate(() => X2IMG.openSettingsPanel('filter'));
    await form.locator('[name=second]').fill('launch');
    await form.locator('[type=submit]').click();
    const rules = panel.locator('[data-rules]');
    await rules.getByText('停用', { exact: true }).click();
    await rules.getByText('编辑', { exact: true }).click();
    await form.locator('[name=second]').fill('notes');
    await form.locator('[type=submit]').click();
    const [edited] = await page.evaluate(() => X2IMG.loadSettings().rules);
    assert.equal(edited.second, 'notes');
    assert.equal(edited.enabled, false);
    await panel.getByText('续期 24 小时').click();
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().temporary[0].until), mute.until + 86400000);
    await page.keyboard.press('Escape');
    await apply({ temporary: [{ ...mute, until: Date.now() + 650 }] });
    assert.deepEqual(await folded(), ['post1']);
    await page.waitForFunction(() => !document.querySelector('article[data-x2img-folded]'));
    const legacy = { author: '', word: 'Launch', zone: 'all', action: 'fold', enabled: true, label: '' };
    await apply({ blockedHandles: ['alice'], rules: [legacy, { ...legacy, word: 'launch', enabled: false }] });
    await page.evaluate(() => X2IMG.openSettingsPanel('filter'));
    await rules.getByText('启用', { exact: true }).click();
    assert.equal(await page.evaluate(() => X2IMG.loadSettings().rules[1].enabled), true);
    await form.locator('[name=action]').selectOption('fold');
    await form.locator('[name=word]').fill('launch');
    await form.locator('[name=preview]').click();
    assert.match(await preview.innerText(), /命中 0 条/);
    assert.deepEqual(errors, []);
  });
}
