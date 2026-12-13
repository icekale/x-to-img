// Runs in the isolated extension world or the userscript sandbox. Read only the
// eligible post body, never a payload or an endpoint supplied by a page event.
function initSmartFilter(cloudRequest, cache) {
  "use strict";
  const selector = 'article[data-testid="tweet"] [data-testid="tweetText"][data-x2img-review]';
  const signals = {
    adult: /私信|看主页|看置顶|进群|🔞|💦|link in bio|dm me/i,
    marketing: /优惠|折扣|限时|返现|领券|推广|特价|开团|购买|促销|discount|promo code|buy now|sale ends/i,
    fraud: /带单|喊单|稳赚|空投|翻倍|合约群|保本|加群|airdrop|guaranteed profit|100x/i,
    bot: /回关|互粉|来访必回|nice post|great post|follow back|^([\p{Emoji_Presentation}])\1{2,}/iu,
    engagement: /互关|互赞|点赞转发|转发抽|评论区扣|关注并|follow for follow|like and repost/i,
    generated: /作为一个(?:人工智能|AI)|综上所述|首先[，,].*其次|as an ai|in conclusion/isu,
  };
  const visible = new Set();
  let config, timer, controller;

  function candidate(node) {
    if (!node.isConnected || !node.matches(selector) || node.closest('[contenteditable="true"], [data-testid="quoteTweet"], [data-testid="tweetTextarea_0"]')) return "";
    const text = node.textContent.trim();
    const flagged = config.categories.some((key) => signals[key].test(text));
    const custom = config.rule && (/https?:\/\/|t\.me\/|私信|推广|加群/i.test(text) ||
      config.rule.split(/[\s,，、。；;：:]+/).some((term) => term.length > 1 && text.includes(term)));
    if (!flagged && !custom) return "";
    return text;
  }

  function redact(text) {
    return text.replace(/https?:\/\/\S+/gi, "[链接]").replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, "[邮箱]")
      .replace(/@[\w]+/g, "[账号]").replace(/\+?\d[\d -]{7,}\d/g, "[号码]").slice(0, 600);
  }

  function schedule() {
    if (config?.enabled && !timer && !controller && !document.hidden) timer = setTimeout(flush, 450);
  }

  async function flush() {
    timer = 0;
    if (document.hidden || !config?.enabled) return;
    const batch = new Map();
    for (const node of visible) {
      const text = candidate(node);
      if (!text) continue;
      const id = node.dataset.x2imgReview;
      if (cache.has(text)) {
        if (cache.get(text) && node.dataset.x2imgVerdict !== id) node.dataset.x2imgVerdict = id;
        continue;
      }
      if (!batch.has(text) && batch.size >= 5) continue;
      if (!batch.has(text)) batch.set(text, []);
      batch.get(text).push({ node, id });
    }
    if (!batch.size) return;
    const posts = [...batch.keys()];
    const request = new AbortController();
    controller = request;
    try {
      const { flags } = await cloudRequest({ type: "filter", filter: config, posts: posts.map(redact) }, request.signal);
      if (request.signal.aborted) return;
      posts.forEach((text, index) => {
        cache.set(text, flags[index]);
        if (!flags[index]) return;
        for (const { node, id } of batch.get(text)) {
          if (node.dataset.x2imgReview === id && candidate(node) === text) node.dataset.x2imgVerdict = id;
        }
      });
    } catch {
      // Fail open, including rate limits. Avoid retrying a failed batch on scroll.
      if (!request.signal.aborted) posts.forEach((text) => cache.set(text, false));
    } finally {
      if (controller === request) {
        controller = null;
        while (cache.size > 500) cache.delete(cache.keys().next().value);
        schedule();
      }
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRect.height > 0) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    schedule();
  });
  const changes = new MutationObserver((records) => {
    let changed = false;
    for (const record of records) {
      const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
      const source = target?.closest('[data-testid="tweetText"]');
      if (source && (source.matches(selector) || visible.has(source) || source.hasAttribute("data-x2img-verdict"))) {
        changed = true;
        source.removeAttribute("data-x2img-verdict");
        if (source.matches(selector)) observer.observe(source);
        else observer.unobserve(source);
      }
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) observer.observe(node);
        node.querySelectorAll(selector).forEach((item) => observer.observe(item));
      }
    }
    for (const node of visible) {
      if (!node.isConnected || !node.matches(selector)) {
        visible.delete(node);
        observer.unobserve(node);
      }
    }
    if (changed) schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  return (next) => {
    if (JSON.stringify(config) === JSON.stringify(next)) return;
    config = next;
    clearTimeout(timer);
    timer = 0;
    controller?.abort();
    controller = null;
    observer.disconnect();
    changes.disconnect();
    visible.clear();
    cache.clear();
    if (!document.body) return;
    // The timeline owns the follow-status exemption. Re-evaluate existing
    // posts when reviews are enabled, even if X hasn't changed their text.
    document.body.toggleAttribute("data-xink-smart-filter", Boolean(config?.enabled));
    document.querySelectorAll("[data-x2img-verdict]").forEach((node) => node.removeAttribute("data-x2img-verdict"));
    if (!config?.enabled) return;
    changes.observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-x2img-review"] });
    document.querySelectorAll(selector).forEach((node) => observer.observe(node));
  };
}
