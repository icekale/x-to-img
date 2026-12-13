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
  assert.deepEqual(errors, []);
});
