// X's rebuilt web client: no data-testid, no <time>, plain textarea composers.
// The markup mirrors x.com and its public bundles, trimmed to what Xink reads.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { origin, previewContext } = require('./preview.cjs');
const { version } = require('../extension/manifest.json');

const script = path.resolve(__dirname, '../x-to-img.user.js');
const id = '2138475914967330927';
const quoted = '2138464588987257050';

const author = (name, handle, link = true) => {
  const wrap = body => link ? `<a class="x-link" href="/${handle}">${body}</a>` : body;
  return `<div class="flex" data-anchor-to-hovered-child=""><div>${wrap(`<div class="x-avatar"><img alt="@${handle}" src="https://pbs.twimg.com/profile_images/1/${handle}_normal.jpg"></div>`)}</div>
    <div class="flex"><span>${wrap(`<div dir="auto">${name}</div>`)}<span aria-label="Verified account" role="button"><svg aria-label="Verified account"><use href="#icon-verified-premium-color"></use></svg></span></span>
    <span>${wrap(`<span dir="ltr">@${handle}</span>`)}</span></div></div>`;
};
const menu = '<div><button data-slot="xds-menu-trigger" aria-haspopup="menu" aria-label="More" type="button"><svg><use href="#icon-more-dots-hor"></use></svg></button></div>';
const action = (name, icon, label) => `<div data-engagement-action="${name}"><button type="button" aria-label="${label}"><svg width="18" height="18"><use href="#icon-${icon}"></use></svg></button></div>`;
const actions = `<div role="group" style="display:flex">${action('reply', 'reply', '12 Replies. Reply')}${action('retweet', 'repost', '34 reposts. Repost')}${action('like', 'heart', '1,234 Likes. Like')}
  ${action('generic', 'bar-chart', '56,789 views. View post analytics')}<div style="display:flex"><span data-engagement-action="bookmark"><button type="button" aria-label="Bookmark"><svg width="18" height="18"><use href="#icon-bookmark"></use></svg></button></span>
  <button data-engagement-action="share" type="button" aria-label="Share"><svg width="18" height="18"><use href="#icon-share-ios"></use></svg></button></div></div>`;
const photo = (handle, post, n) => `<div class="photo" style="flex:none;width:300px"><div inert=""><img alt="Image" src="https://pbs.twimg.com/media/P${n}?format=jpg&amp;name=small"></div><a href="/${handle}/status/${post}/photo/${n}"><span class="sr-only">View media</span></a></div>`;
const quote = `<div data-slot="embedded-tweet-frame" role="link" data-navigation-stop=""><a aria-hidden="true" href="/bob/status/${quoted}"></a><article>
  <div>${author('Bob', 'bob', false)}<span id="_r_9_">9h</span></div><div class="whitespace-pre-wrap" dir="auto" lang="en"><span>Quoted words</span></div>
  <div class="snap-x" data-scroll-fade="end" style="display:flex;overflow-x:auto;width:400px;height:200px">${photo('bob', quoted, 1)}${photo('bob', quoted, 2)}</div></article></div>`;
const poll = `<div class="flex empty:hidden" id="_r_1_-attachments"><div aria-hidden="true"><div>${[['Yes', '57.5'], ['No', '42.5']].map(([label, share]) =>
  `<div class="grid"><span><span data-label="${label}" aria-hidden="true"></span><span>${label}</span></span><span><span class="sr-only">${share}%</span><span aria-hidden="true"><span>5</span><span>%</span></span></span></div>`).join('')}</div><div>10 votes</div></div></div>`;
const card = `<div class="flex empty:hidden" id="_r_2_-attachments"><div><div><a href="https://t.co/abc" target="_blank"><div><img alt="A card title" src="https://pbs.twimg.com/card_img/1/x?format=jpg&amp;name=medium"></div><div><div dir="auto">A card title</div></div></a>
  <a href="https://t.co/abc" target="_blank"><div>From example.com</div></a></div></div></div>`;
const cover = `<div class="flex empty:hidden" id="_r_3_-attachments"><div><div aria-hidden="true" inert="" class="blur-2xl">${photo('covered', '2135455971493441628', 1)}</div>
  <div class="absolute"><div><div><div>Content warning: Nudity and Sensitive content</div><div>The post author flagged this post as showing sensitive content.</div></div><button type="button" onclick="window.shown = (window.shown || 0) + 1">Show</button></div></div></div></div>`;
const row = (key, post, handle, text, { extra = '', social = '', more = '' } = {}) => `<li><div role="article" tabindex="0" data-navigation-stop="" data-href="/${handle}/status/${post}"><a aria-hidden="true" href="/${handle}/status/${post}"></a>
  <article role="none">${social && `<div><a id="_r_${key}_-social" href="/${handle}">${social}</a></div>`}<div style="display:flex"><div data-post-avatar="true"></div><div style="flex:1"><div style="display:flex"><div style="flex:1">${author(handle, handle).replace('<div class="flex"><span>', `<div class="flex" id="_r_${key}_-author"><span>`)}
  <a id="_r_${key}_-time" href="/${handle}/status/${post}">2h</a></div>${menu}</div><div class="whitespace-pre-wrap" dir="auto" lang="en"><span id="_r_${key}_-text"><span>${text}</span></span>${more}</div>${extra}<div id="_r_${key}_-counts">${actions}</div></div></div></article></div></li>`;
const focal = (composer = '') => `<article><div class="flex"><div>${author('Alice', 'alice')}${menu}</div><div class="whitespace-pre-wrap" dir="auto" lang="ja"><span>お元気ですか？ <a href="/carol/status/1">link</a></span></div>
  <div class="empty:hidden">${quote}</div><div><a id="_r_5h_" href="/alice/status/${id}">11:22</a></div><div>${actions}</div>${composer}</div></article>`;
const submit = (label, disabled = '') => `<button type="button" data-slot="xds-button" class="group x-button bg-btn-primary text-inverted" ${disabled}><span>${label}</span></button>`;
const inlineComposer = `<div class="hidden sm:flex" style="display:block"><div data-composer="v2" tabindex="-1"><div style="display:grid;grid-template-columns:minmax(0,1fr) auto"><div class="field"><textarea aria-label="Post your reply" writingsuggestions="false" rows="1"></textarea></div>
  <div style="grid-column-start:2;display:flex">${submit('Reply', 'aria-disabled="true"')}</div></div></div></div>`;
const shell = (main, side = '') => `<!doctype html><html lang="en" data-app-env="prod" data-theme="light" DATA-HTML><head><meta charset="utf-8"></head><body style="background:#fff"><div data-app-frame=""><div><div data-app-frame-nav=""><a href="/i/grok">Grok</a><a href="/i/premium_sign_up">Premium</a></div>
  <div><main style="width:600px">${main}</main><aside>${side}</aside></div></div></div></body></html>`;

for (const extension of [false, true]) test(`reads posts, quotes, polls, cards and labels in the rebuilt client (${extension ? 'MV3' : 'GM'})`, async t => {
  const context = await previewContext(t, extension, { width: 1000, height: 900 });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const more = '<button type="button">Show more</button>';
  const html = shell(`<ul>${row('a', id, 'alice', 'Hello world', { extra: `<div class="empty:hidden" id="_r_a_-attachments">${quote}</div>` })}
    ${row('b', '1604617643973124097', 'polly', 'Vote', { extra: poll })}${row('c', '2135455971493441626', 'linker', 'Read this', { extra: card, more })}
    ${row('d', '2135455971493441627', 'brand', 'Buy it', { social: 'Ad' })}${row('e', '2135455971493441628', 'covered', 'Look', { extra: cover })}</ul>`,
  `<section class="trends"><h2>What’s happening</h2><a href="/explore">Show more</a></section><section class="people"><div class="x-avatar"></div></section>`)
    .replace('DATA-HTML', 'data-x2img-preview="1"');
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }) : route.abort());
  await page.goto(`${origin}/home`);
  await page.evaluate(() => document.querySelector('[data-href^="/linker/"] [id$="-author"] > span')
    .insertAdjacentHTML('beforeend', '<svg data-icon="icon-lock-locked-fill" aria-label="Protected account"></svg>'));
  if (!extension) await page.addScriptTag({ path: script });
  assert.equal(await page.locator('[data-x2img-tools]').count(), 0, 'waits for X to finish rendering');
  await page.evaluate(() => { document.documentElement.dataset.rendered = 'true'; });
  // Large batches continue in the next frame.
  await page.waitForFunction(() => document.querySelectorAll('article[data-xink-post]').length >= 5);
  const posts = await page.evaluate(() => [...document.querySelectorAll('article[data-xink-post]')].map(node => window.X2IMG.parseTweet(node)));
  assert.equal(posts.length, 5, 'the quoted article is not a separate post');
  const [first, voted, linked] = posts;
  assert.deepEqual([first.id, first.handle, first.name, first.text, first.verified], [id, 'alice', 'alice', 'Hello world', true]);
  assert.equal(first.createdAt, '2026-12-31T03:22:43.746Z');
  assert.deepEqual([first.replies, first.retweets, first.likes, first.views], [12, 34, 1234, 56789]);
  assert.deepEqual([first.quote.handle, first.quote.text, first.quote.photos.length], ['bob', 'Quoted words', 1]);
  assert.deepEqual(first.photos, [], 'quoted photos stay with the quote');
  assert.deepEqual(voted.poll.options, [{ label: 'Yes', percent: 57.5 }, { label: 'No', percent: 42.5 }]);
  assert.deepEqual([linked.linkCard.title, linked.linkCard.domain, linked.truncated, linked.text], ['A card title', 'example.com', true, 'Read this']);
  assert.match(await page.locator('[data-x2img-folded]').innerText(), /推广贴文/);
  assert.equal(await page.locator('article[data-xink-post] [data-x2img-filter]').count(), 4, 'folded posts have no toolbar');
  assert.equal(await page.locator('[data-slot="embedded-tweet-frame"] [data-x2img-tools]').count(), 0);

  // X marks a carousel only while it overflows. The grid ends the overflow, so
  // styles tied to that mark would switch the layout back and forth forever.
  const layouts = await page.evaluate(() => new Promise(resolve => {
    const list = document.querySelector('.snap-x');
    const measure = () => list.toggleAttribute('data-scroll-fade', list.scrollWidth > list.clientWidth);
    const resize = new ResizeObserver(measure);
    for (const node of [list, ...list.children]) resize.observe(node);
    const seen = [];
    const sample = () => {
      seen.push(getComputedStyle(list).display);
      if (seen.length < 30) requestAnimationFrame(sample);
      else { resize.disconnect(); resolve({ seen: [...new Set(seen)], marked: list.hasAttribute('data-scroll-fade') }); }
    };
    requestAnimationFrame(sample);
  }));
  assert.deepEqual(layouts, { seen: ['grid'], marked: false }, 'the photo grid stays put');
  await page.evaluate(() => window.X2IMG.saveSettings({ mediaGrid: false }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.snap-x')).display === 'flex');
  await page.evaluate(() => window.X2IMG.saveSettings({ mediaGrid: true }));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.snap-x')).display === 'grid');
  // Five or more items keep X's carousel, also when they arrive or leave later.
  for (const [count, display] of [[3, 'grid'], [4, 'grid'], [5, 'flex'], [11, 'flex'], [4, 'grid'], [1, 'flex'], [2, 'grid']]) {
    await page.evaluate(count => {
      const list = document.querySelector('.snap-x');
      while (list.children.length > count) list.lastElementChild.remove();
      while (list.children.length < count) list.append(list.firstElementChild.cloneNode(true));
    }, count);
    await page.waitForFunction(([count, display]) => {
      const list = document.querySelector('.snap-x');
      return getComputedStyle(list).display === display && (list.dataset.x2imgGridList ?? null) === (display === 'grid' ? String(count) : null);
    }, [count, display]);
  }
  assert.equal(await page.locator('[data-xink-author="linker"] [data-testid="User-Name"] [data-testid="icon-lock"]').count(), 1, 'protected authors stay marked');
  assert.equal(await page.evaluate(() => window.shown), 1, 'reveals sensitive media once');

  // React reuses nodes. A recycled row must follow its new post.
  await page.evaluate(next => {
    const article = document.querySelector('article[data-xink-post]');
    article.querySelector('[id$="-attachments"]').remove();
    article.querySelector('[id$="-time"]').setAttribute('href', `/alice/status/${next}`);
    article.querySelector('[id$="-text"] span').firstChild.data = 'Changed';
  }, '2138475914967330928');
  await page.locator('article[data-xink-post="2138475914967330928"]').waitFor();
  assert.equal(await page.evaluate(() => window.X2IMG.parseTweet(document.querySelector('article[data-xink-post]')).quote), null);

  await page.evaluate(() => window.X2IMG.saveSettings({ trends: true, suggestions: true, grok: true, premium: true }));
  await page.waitForFunction(() => document.documentElement.hasAttribute('data-xink-trends'));
  for (const selector of ['.trends', '.people', 'a[href="/i/grok"]', 'a[href^="/i/premium"]']) assert.equal(await page.locator(selector).isVisible(), false, selector);
  await page.evaluate(() => window.X2IMG.openSettingsPanel());
  assert.equal(await page.locator('#x2img-panel .brand small').innerText(), `v${version}`, 'settings show the running version');
  assert.deepEqual(errors, []);
});

const setup = async (t, url, body) => {
  const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.XINK_CHROMIUM });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: body.replace('DATA-HTML', 'data-rendered="true"') }) : route.abort());
  await page.goto(url);
  await page.evaluate(() => {
    window.requests = [];
    window.inputs = [];
    document.addEventListener('input', event => inputs.push([event.inputType, event.target.value]), true);
    const store = new Map([['x2img-translation-v1', { provider: 'edge', replyProvider: 'custom', model: 'fixture', endpoint: 'https://example.org/v1', smartReply: true, replyContext: true }]]);
    window.GM_getValue = (key, fallback) => store.get(key) ?? fallback;
    window.GM_setValue = (key, value) => store.set(key, value);
    window.GM_xmlhttpRequest = request => {
      const data = JSON.parse(request.data);
      requests.push(data);
      const content = /translat|翻译/i.test(data.messages?.[0].content || '') ? '元気です。' : 'Drafted reply';
      setTimeout(() => request.onload({ status: 200, responseText: JSON.stringify({ choices: [{ message: { content } }] }) }), 0);
    };
  });
  await page.addScriptTag({ path: script });
  return page;
};

test('translates and undoes a draft in the inline textarea', async t => {
  const page = await setup(t, `https://x.com/alice/status/${id}`, shell(focal(inlineComposer)));
  const field = page.locator('textarea');
  await field.fill('我很好');
  assert.equal(await page.locator('[data-x2img-composer]').count(), 1);
  await page.getByRole('button', { name: '译成日语' }).click();
  await page.locator('[data-x2img-translation-preview]').getByText('一键填入').click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  assert.equal(await field.inputValue(), '元気です。');
  assert.deepEqual(await page.evaluate(() => inputs.at(-1)), ['insertText', '元気です。'], 'X sees a native edit');
  const request = await page.evaluate(() => JSON.stringify(requests));
  assert.match(request, /お元気ですか/);
  assert.doesNotMatch(request, /Quoted words/);
  await page.getByRole('button', { name: '撤销翻译' }).click();
  await page.waitForFunction(() => document.querySelector('textarea').value === '我很好');
  // Sending clears the value without an input event.
  await page.evaluate(() => {
    document.querySelector('textarea').value = '';
    document.querySelector('[data-composer] .bg-btn-primary').setAttribute('aria-disabled', 'false');
  });
  await page.waitForFunction(() => document.querySelector('[data-x2img-composer]').shadowRoot.querySelector('button').disabled);
  // The unsent draft must never be read as the post's own text.
  assert.equal(await page.locator('[data-composer] [data-testid]').count(), 0);
  assert.deepEqual(page.errors, []);
});

test('extension translates a draft in the inline textarea', async t => {
  const directory = path.resolve(__dirname, '../extension');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium', executablePath: process.env.XINK_CHROMIUM, viewport: { width: 1000, height: 800 },
    args: [`--load-extension=${directory}`, `--disable-extensions-except=${directory}`],
  });
  t.after(() => context.close());
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  await worker.evaluate(async () => {
    self.fetch = async () => Response.json([{ translations: [{ text: 'Good morning' }] }]);
    await chrome.storage.local.set({ 'x2img-translation-v1': { provider: 'edge', replyProvider: 'edge' }, 'x2img-language': 'en' });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const body = shell(focal(inlineComposer)).replace('DATA-HTML', 'data-rendered="true"');
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html; charset=utf-8', body }) : route.abort());
  await page.goto(`https://x.com/alice/status/${id}`);
  await page.locator('[data-x2img-composer]').waitFor();
  await page.locator('textarea').fill('早安');
  await page.locator('[data-x2img-composer] button').click();
  await page.getByRole('button', { name: '撤销翻译' }).waitFor();
  assert.equal(await page.locator('textarea').inputValue(), 'Good morning');
});

for (const [name, target] of [['fills the reply dialog for the same post', id], ['refuses a reply dialog for another post', quoted]]) {
  test(name, async t => {
    const page = await setup(t, 'https://x.com/home', shell(`<ul>${row('a', id, 'alice', 'Hello world')}</ul>`));
    await page.evaluate(({ target, button }) => {
      document.querySelector('[data-engagement-action="reply"] button').onclick = () => {
        history.pushState({}, '', `/compose/post?in_reply_to=${target}`);
        const dialog = document.createElement('div');
        dialog.setAttribute('role', 'dialog');
        dialog.dataset.composer = 'v2';
        dialog.dataset.modalSlotSurface = '';
        dialog.style.cssText = 'position:fixed;inset:80px;background:#fff';
        dialog.innerHTML = `<div data-compose-post-id="post-0"><textarea writingsuggestions="false"></textarea></div><div style="display:flex">${button}</div>`;
        document.body.append(dialog);
      };
    }, { target, button: submit('Reply') });
    await page.locator('[data-xink-reply]').click();
    const panel = page.locator('[data-x2img-result]');
    await panel.getByText('Drafted reply').first().waitFor();
    await panel.locator('[data-fill]').click();
    const field = page.locator('[role=dialog] textarea');
    await field.waitFor();
    if (target === id) await page.waitForFunction(() => document.querySelector('[role=dialog] textarea').value === 'Drafted reply');
    else {
      await page.locator('[data-x2img-notice]').getByText(/无法确认/).waitFor();
      assert.equal(await field.inputValue(), '');
    }
    assert.deepEqual(page.errors, []);
  });
}
