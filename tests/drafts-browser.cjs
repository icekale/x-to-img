const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');

test('smart replies, rewriting, back-translation, undo and two-way post translation', async t => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 720 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<main><div role="dialog">
    <article data-testid="tweet"><div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time>now</time></a></div>
    <div data-testid="tweetText" lang="ja">お元気ですか？</div><div data-testid="quoteTweet"><div data-testid="tweetText">private quote</div></div></article>
    <div data-testid="tweetTextarea_0" contenteditable="true" style="min-height:28px"></div>
    <div data-testid="toolBar"><button data-testid="tweetButton">Reply</button></div>
  </div></main>` }));
  await page.goto('https://x.com/compose/post');
  await page.evaluate(() => {
    window.requests = [];
    const store = new Map([['x2img-translation-v1', {
      provider: 'edge', replyProvider: 'custom', model: 'fixture', endpoint: 'https://example.org/v1',
      smartReply: true, draftStyle: 'casual', replyContext: true, reverseTarget: 'zh-Hans', backTranslate: true,
    }]]);
    window.GM_getValue = (key, fallback) => store.get(key) ?? fallback;
    window.GM_setValue = (key, value) => store.set(key, value);
    window.GM_xmlhttpRequest = request => {
      const body = JSON.parse(request.data);
      requests.push({ url: request.url, body });
      const prompt = body.messages?.[0].content || '';
      const content = prompt.includes('简体中文') ? '很好' : prompt.includes('润色') ? '元気ですよ！' :
        prompt.includes('压缩') ? '元気！' : '元気です。';
      const data = body.messages ? { choices: [{ message: { content } }] } : [{ translations: [{ text: '早上好' }] }];
      request.onload({ status: 200, responseText: JSON.stringify(data) });
    };
  });
  await page.addScriptTag({ path: path.resolve(__dirname, '../x-to-img.user.js') });
  const editor = page.locator('[contenteditable]');
  const panel = page.locator('[data-x2img-translation-preview]');
  const button = page.locator('[data-x2img-composer] button');
  await editor.fill('我很好');
  await page.getByRole('button', { name: '译成日语' }).click();
  await panel.getByText(/回译 · 简体中文/).waitFor();
  assert.equal(await editor.innerText(), '我很好');
  assert.equal(await panel.locator('.text').innerText(), '元気です。');
  assert.match(await panel.locator('.count').innerText(), /280/);
  assert.equal(await panel.evaluate(node => node.scrollWidth <= node.clientWidth), true);
  await panel.getByText('润色').click();
  await panel.getByText('元気ですよ！').waitFor();
  await panel.getByText('智能缩短').click();
  await panel.getByText('元気！').waitFor();
  await panel.getByText('一键填入').click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  assert.equal(await editor.innerText(), '元気！');
  await button.click();
  await page.waitForFunction(() => document.querySelector('[contenteditable]').innerText === '我很好');
  const jobs = await page.evaluate(() => requests);
  assert.match(jobs[0].body.messages[0].content, /日语/);
  assert.match(jobs[0].body.messages[0].content, /自然口语/);
  assert.deepEqual(JSON.parse(jobs[0].body.messages[1].content), { parent: 'お元気ですか？', draft: '我很好' });
  assert.doesNotMatch(JSON.stringify(jobs), /private quote/);
  assert.doesNotMatch(JSON.stringify(jobs.slice(1)), /お元気ですか/);
  await page.evaluate(() => document.querySelector('article').remove());
  await editor.fill('Good morning');
  await page.getByRole('button', { name: '译成简体中文' }).click();
  await panel.getByText('早上好').waitFor();
  const last = await page.evaluate(() => requests.at(-1));
  assert.match(last.url, /edge\.microsoft\.com.*to=zh-Hans/);
  assert.deepEqual(last.body, ['Good morning']);
  await page.evaluate(() => {
    const dialog = document.querySelector('[role=dialog]');
    const other = dialog.cloneNode(true);
    other.querySelectorAll('[data-x2img-composer], [data-x2img-translation-preview]').forEach(node => node.remove());
    dialog.after(other);
  });
  const second = page.locator('[role=dialog]').last();
  await second.locator('[contenteditable]').fill('Hello from a small town in 中国');
  await second.getByRole('button', { name: '译成简体中文' }).waitFor();
  await second.locator('[contenteditable]').fill('我的 Xink 笔记');
  await second.getByRole('button', { name: '译成英语' }).waitFor();
  assert.equal(await editor.first().innerText(), 'Good morning');
  assert.equal(await panel.count(), 1);
  await second.locator('[contenteditable]').evaluate(node => node.replaceWith(node.cloneNode(true)));
  await second.locator('[contenteditable]').fill('こんにちは');
  await second.getByRole('button', { name: '译成英语' }).waitFor();
  assert.deepEqual(errors, []);
});

const extensionDir = path.resolve(__dirname, '../extension');

test('extension: reply scene routes to the reply provider with opted-in context; post scene to the post provider', async t => {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', executablePath: process.env.XINK_CHROMIUM,
    args: [`--load-extension=${extensionDir}`, `--disable-extensions-except=${extensionDir}`],
    viewport: { width: 700, height: 800 },
  });
  t.after(() => context.close());
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  await worker.evaluate(async () => {
    chrome.permissions.contains = async () => true;
    self.seen = [];
    self.fetch = async (url, options) => {
      const href = String(url);
      const body = JSON.parse(options.body);
      self.seen.push({ href, body });
      if (href.includes('edge.microsoft.com')) return Response.json([{ translations: [{ text: 'EDGE' }] }]);
      if (self.hold) await new Promise(resolve => { self.release = resolve; });
      return Response.json({ choices: [{ message: { content: 'MODEL' }, finish_reason: 'stop' }] });
    };
    await chrome.storage.local.set({ 'x2img-translation-v1': {
      provider: 'edge', replyProvider: 'custom', endpoint: 'https://example.org/v1', model: 'fixture',
      smartReply: true, replyContext: true, autoTranslate: true,
    }, 'x2img-language': 'en' });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const body = `<main><div role="dialog">
    <article data-testid="tweet"><div data-testid="User-Name"><a href="/alice">Alice</a><a href="/alice/status/123"><time>now</time></a></div>
    <div data-testid="tweetText" lang="ja">お元気ですか？</div></article>
    <div data-testid="tweetTextarea_0" contenteditable="true" style="min-height:28px"></div>
    <div data-testid="toolBar"><button data-testid="tweetButton">Reply</button></div></div></main>`;
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body }) : route.abort());
  await page.goto('https://x.com/compose/post');
  await page.locator('[data-x2img-composer]').waitFor();
  await page.locator('[contenteditable]').fill('我很好');
  const button = page.locator('[data-x2img-composer] button');
  const editor = page.locator('[contenteditable]');
  const panel = page.locator('[data-x2img-translation-preview]');
  const requests = () => worker.evaluate(() => self.seen);
  await button.click();
  await panel.getByText('MODEL', { exact: true }).waitFor();
  assert.equal(await editor.innerText(), '我很好');
  assert.deepEqual(JSON.parse((await requests())[0].body.messages[1].content), { parent: 'お元気ですか？', draft: '我很好' });
  for (const action of ['润色', '智能缩短']) {
    for (let i = 0; i < 2; i++) {
      const count = (await requests()).length;
      await panel.getByText(action).click();
      await panel.getByText(/译文没有变化|未能缩短/).waitFor();
      assert.equal((await requests()).length, count + 1);
    }
  }
  const setParent = (lang, value) => page.locator('[data-testid=tweetText]').evaluate((node, [code, text]) => {
    node.lang = code;
    node.textContent = text;
  }, [lang, value]);
  await setParent('zh', '这个软件很好用');
  await editor.fill('这个我也喜欢');
  await page.waitForTimeout(1500);
  assert.equal((await requests()).length, 5);
  for (const [lang, text, label] of [['zh', '這個軟體真的很好用', '繁体中文'], ['und', 'ありがとう', '日语'], ['in', 'Halo', '印尼语']]) {
    await setParent(lang, text);
    await editor.fill(`Thanks ${lang}`);
    await page.getByRole('button', { name: `译成${label}` }).waitFor();
  }
  await page.evaluate(() => {
    const post = document.querySelector('article');
    post.before(post.cloneNode(true));
  });
  await editor.fill('多条候选');
  await button.click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  const ambiguous = (await requests()).at(-1);
  assert.match(ambiguous.href, /example\.org/);
  assert.equal(ambiguous.body.messages[1].content, '多条候选');
  await worker.evaluate(() => { self.hold = true; });
  await editor.fill('等待翻译');
  await button.click();
  await page.getByRole('button', { name: '取消翻译' }).waitFor();
  await worker.evaluate(async () => {
    for (let i = 0; i < 100 && !self.release; i++) await new Promise(resolve => setTimeout(resolve, 10));
    if (!self.release) throw new Error('Missing pending request');
  });
  await editor.fill('更新的内容');
  await editor.blur();
  await worker.evaluate(() => self.release());
  await page.waitForTimeout(150);
  assert.equal(await editor.innerText(), '更新的内容');
  assert.equal(await panel.count(), 0);
  await page.evaluate(() => document.querySelectorAll('article').forEach(post => post.remove()));
  await editor.fill('早安');
  await button.click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  assert.equal(await editor.innerText(), 'EDGE');
  assert.deepEqual((await requests()).at(-1).body, ['早安']);
});
