// Run with the same Chromium and playwright-core setup as tests/browser.cjs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright-core');

test('timeline work follows content changes, yields between batches and releases removed rows', async t => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage();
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
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    document.querySelector('time').parentElement.href = '/alice/status/9999';
  });
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => calls.timelinePost), 33);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForSelector('[data-xink-post="9999"] [data-x2img-download][data-tweet-id="9999"]');
  await page.evaluate(() => X2IMG.saveSettings({ markRead: true, rules: [
    { enabled: true, action: 'highlight', word: 'sample', author: '', label: '', zone: 'all' },
  ] }));
  for (let start = 2000; start < 3024; start += 32) {
    await page.evaluate(id => populate(id), start);
    await ready();
    assert.deepEqual(await page.evaluate(() => [X2IMG.readingRows.size, X2IMG.highlightRows.size]), [32, 32]);
  }
  await page.evaluate(() => document.querySelector('main').replaceChildren());
  await page.waitForFunction(() => !X2IMG.readingRows.size && !X2IMG.highlightRows.size);
  assert.deepEqual(errors, []);
});
