// Run with the same Chromium and playwright-core setup as tests/browser.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright-core');

test('timeline work follows content changes, yields between batches and releases removed rows', async t => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html', body: '<html data-x2img-preview="1"><body><main></main></body></html>' })
    : route.abort());
  await page.goto('https://x.com/home');
  await page.evaluate(() => {
    window.GM_getValue = (_, fallback) => fallback;
    window.GM_setValue = () => {};
    window.calls = { timelinePost: 0, parseTweet: 0, collectDownloadMedia: 0, sweepAds: 0 };
    window.populate = start => {
      document.querySelector('main').innerHTML = Array.from({ length: 32 }, (_, offset) => {
        const id = start + offset;
        return `<article data-testid="tweet"><div data-testid="User-Name"><a href="/alice">Alice</a>
          <a href="/alice/status/${id}"><time>now</time></a></div>
          <div data-testid="tweetText"><span>sample</span><a href="/topic">#topic</a></div>
          <div data-testid="tweetPhoto"><img src="https://pbs.twimg.com/media/${id}.jpg"></div>
          <div role="group"><button data-testid="reply">Reply</button><button data-testid="like"><span>1</span></button>
          <button data-testid="share">Share</button></div></article>`;
      }).join('');
    };
    populate(1000);
  });
  // Instrument the fixture only. Timing thresholds would vary with the host CPU.
  let script = await readFile(path.resolve(__dirname, '../x-to-img.user.js'), 'utf8');
  for (const name of Object.keys(await page.evaluate(() => calls))) {
    const signature = new RegExp(`function ${name}\\([^\\n]*?\\) \\{`);
    assert.match(script, signature);
    script = script.replace(signature, `$& window.calls.${name}++;`);
  }
  script = script.replace('window.X2IMG = {', 'window.X2IMG = { readingRows, highlightRows,');
  script += '\nwindow.firstBatch = window.calls.timelinePost;';
  await page.addScriptTag({ content: script });
  assert.ok(await page.evaluate(() => firstBatch > 0 && firstBatch < 32));
  const ready = () => page.waitForFunction(() => document.querySelectorAll('[data-x2img-download]').length === 32);
  await ready();
  assert.deepEqual(await page.evaluate(() => calls), { timelinePost: 32, parseTweet: 0, collectDownloadMedia: 0, sweepAds: 1 });
  await page.evaluate(() => {
    document.querySelectorAll('time').forEach(time => { time.firstChild.data = '1m'; });
    document.querySelectorAll('[data-testid=like] span').forEach(span => { span.textContent = '2'; });
    document.querySelector('[data-testid=tweetText] span').firstChild.data = 'edited';
  });
  await page.waitForFunction(() => calls.timelinePost > 32);
  assert.deepEqual(await page.evaluate(() => calls), { timelinePost: 33, parseTweet: 0, collectDownloadMedia: 0, sweepAds: 1 });
  assert.equal(await page.evaluate(() => X2IMG.parseTweet(document.querySelector('article')).text), 'edited#topic');
  await page.evaluate(() => {
    const first = document.querySelector('article');
    first.querySelector('[data-xink-translate]').remove();
    first.querySelector('[data-x2img-filter]').remove();
  });
  await page.waitForFunction(() => ['data-xink-translate', 'data-x2img-filter', 'data-x2img-summary'].every(
    key => document.querySelector('article').querySelectorAll(`[${key}]`).length === 1));
  const beforeHide = await page.evaluate(() => calls.timelinePost);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    document.querySelector('time').parentElement.href = '/alice/status/9999';
    localStorage.setItem('x2img-settings-v1', JSON.stringify({ markRead: true }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'x2img-settings-v1' }));
    localStorage.setItem('xink-read-v1', '["9999"]');
    window.dispatchEvent(new StorageEvent('storage', { key: 'xink-read-v1' }));
  });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => calls.timelinePost), beforeHide);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('[data-xink-post="9999"] [data-x2img-download][data-tweet-id="9999"]');
  await page.waitForFunction(() => X2IMG.readingRows.size === 32);
  assert.equal(await page.locator('[data-xink-read="9999"]').count(), 1);
  assert.equal(await page.evaluate(() => {
    const before = calls.timelinePost;
    localStorage.setItem('xink-read-v1', '[]');
    window.dispatchEvent(new StorageEvent('storage', { key: 'xink-read-v1' }));
    return calls.timelinePost - before;
  }), 0);
  assert.equal(await page.locator('[data-xink-read="9999"]').count(), 0);
  await page.evaluate(() => X2IMG.saveSettings({ markRead: true, rules: [
    { enabled: true, action: 'highlight', word: 'sample', author: '', label: '', zone: 'all' },
  ] }));
  for (let start = 2000; start < 3024; start += 32) {
    await page.evaluate(id => populate(id), start);
    await ready();
    assert.deepEqual(await page.evaluate(() => [X2IMG.readingRows.size, X2IMG.highlightRows.size]), [32, 32]);
  }
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) X2IMG.injectAll();
  });
  assert.equal(await page.evaluate(() => CSS.highlights.get('xink-words').size), 32);
  const peer = await context.newPage();
  await peer.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<main></main>' }));
  await peer.goto('https://x.com/home');
  const settings = await page.evaluate(() => X2IMG.loadSettings());
  await peer.evaluate(values => localStorage.setItem('x2img-settings-v1', JSON.stringify(values)), { ...settings, rules: [] });
  await page.waitForFunction(() => !X2IMG.highlightRows.size);
  await peer.close();
  await page.evaluate(() => document.querySelector('main').replaceChildren());
  await page.waitForFunction(() => !X2IMG.readingRows.size && !X2IMG.highlightRows.size);

  await page.evaluate(() => {
    populate(5000);
    for (const index of [0, 30]) {
      const row = document.querySelectorAll('article')[index];
      row.querySelector('[data-testid=tweetText]').textContent = 'A sufficiently long matching sentence across two authors';
      if (index) row.querySelector('a').href = '/bob';
    }
    window.scrollTo(0, document.body.scrollHeight);
    X2IMG.saveSettings({ hideDuplicates: true, customWords: ['😎'] });
  });
  await page.waitForSelector('[data-xink-post="5030"][data-x2img-folded]');
  assert.equal(await page.locator('[data-xink-post="5000"][data-x2img-folded]').count(), 0);
  await page.evaluate(() => {
    X2IMG.saveSettings({ hideDuplicates: false });
    history.pushState({}, '', '/alice/status/6000');
    populate(6000);
  });
  await page.waitForFunction(() => document.querySelector('[data-xink-thread]')?.dataset.xinkThread.split(',').length === 32);
  const first = page.locator('[data-xink-post="6000"]');
  await first.locator('[data-testid=tweetPhoto]').evaluate(box => {
    box.innerHTML = '<video src="blob:https://x.com/missing"></video>';
  });
  await page.waitForTimeout(200);
  await first.locator('[data-x2img-download] button').click();
  await page.getByText('请先展开媒体或打开贴文详情后重试').waitFor();
  assert.equal(await first.locator('[data-x2img-download]').count(), 0);
  await first.locator('video').evaluate(video => { video.src = 'https://video.twimg.com/test.mp4'; });
  await first.locator('[data-x2img-download]').waitFor();
  await first.locator('[data-testid=tweetText]').evaluate(body => {
    body.innerHTML = '<img alt="😀"><a href="/topic">#topic</a>';
  });
  await page.waitForTimeout(200);
  await first.locator('[data-testid=tweetText] img').evaluate(image => { image.alt = '😎'; });
  await page.waitForSelector('[data-xink-post="6000"][data-x2img-folded]');
  assert.deepEqual(errors, []);
});
