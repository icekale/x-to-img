// Only the extension worker and the userscript sandbox read the library.
const XinkLibraryStore = (() => {
  "use strict";
  const key = "xink-library-v1";
  const visitKey = "xink-visits-v1";
  const bytes = value => new TextEncoder().encode(JSON.stringify(value)).length;
  const day = 86400000;
  const expiry = [7, 30, 90];
  const states = ["", "unread", "read", "archived"];
  const defaultTemplate = "# {author}\n\n{date}\n\n{summary}\n\n{text}\n\n{translation}\n\n{note}\n\n{url}";
  const empty = () => ({ entries: {}, history: {}, enabled: false, days: 30, epoch: "", template: defaultTemplate });
  const fields = { author: 300, handle: 50, date: 60, text: 500000, group: 100, tags: 500, note: 10000,
    summary: 100000, translation: 500000 };

  function check(condition) {
    if (!condition) throw new Error("阅读库数据格式有误");
  }

  function clean(item) {
    check(item && typeof item.id === "string" && /^\d{1,25}$/.test(item.id));
    const entry = { id: item.id };
    for (const [name, max] of Object.entries(fields)) {
      const value = item[name] ?? "";
      check(typeof value === "string" && value.length <= max);
      entry[name] = value;
    }
    check(/^\w{0,30}$/.test(entry.handle));
    entry.url = `https://x.com/${entry.handle || "i"}/status/${entry.id}`;
    return entry;
  }

  function savedEntry(item) {
    const entry = clean(item);
    check(typeof item.starred === "boolean" && states.includes(item.status) && (item.starred || item.status));
    check(Number.isFinite(item.progress) && item.progress >= 0 && item.progress <= 1);
    check(Number.isSafeInteger(item.saved) && item.saved > 0 && item.saved < 8640000000000000);
    return { ...entry, starred: item.starred, status: item.status, progress: item.progress,
      saved: item.saved, revision: crypto.randomUUID() };
  }

  function change(data, action, now) {
    const { type, id } = action;
    const entry = data.entries[id];
    const policy = () => ({ enabled: data.enabled, days: data.days, epoch: data.epoch });
    let changed = false;
    function expire() {
      for (const [postId, visit] of Object.entries(data.history)) {
        if (now - visit.visited >= data.days * day) {
          delete data.history[postId];
          changed = true;
        }
      }
    }
    expire();
    if (type === "policy") return { changed, result: policy() };
    if (type === "list") return { changed, result: data };
    if (type === "visit") {
      if (!data.enabled || action.epoch !== data.epoch) return { changed, result: false };
      const post = clean(action.post);
      data.history[post.id] = { ...post, visited: now };
      const visits = Object.values(data.history).sort((a, b) => a.visited - b.visited);
      let size = bytes(data.history);
      while (visits.length > 1000 || size > 2 * 1024 * 1024) {
        const oldest = visits.shift();
        size -= bytes(oldest);
        delete data.history[oldest.id];
      }
    } else if (type === "history" || type === "clear-history") {
      if (type === "clear-history") data.history = {};
      else {
        check(expiry.includes(action.days) && typeof action.enabled === "boolean");
        data.days = action.days;
        data.enabled = action.enabled;
        expire();
      }
      data.epoch = crypto.randomUUID();
      return { changed: true, result: policy() };
    } else if (type === "import") {
      const backup = action.backup;
      check(backup?.format === "xink-library-v1" && Array.isArray(backup.entries));
      const items = backup.entries.map(savedEntry);
      let count = 0;
      for (const item of items) {
        if (data.entries[item.id]) continue;
        data.entries[item.id] = item;
        count++;
      }
      return { changed: count > 0 || changed, result: count };
    } else if (type === "template") {
      check(typeof action.value === "string" && action.value.length <= 4000);
      data.template = action.value.trim() || defaultTemplate;
    } else if (type === "later") {
      const post = clean(action.post);
      const old = data.entries[post.id];
      if (old?.status) return { changed, result: false };
      data.entries[post.id] = savedEntry({ starred: false, saved: now, ...post, ...old, status: "unread", progress: 0 });
    } else {
      check(typeof id === "string" && /^\d{1,25}$/.test(id));
      if (entry?.revision !== action.revision) throw new Error("记录已更新，请重新打开后再试");
      if (type === "save") {
        check(action.item.id === id);
        data.entries[id] = savedEntry({ ...action.item, saved: entry?.saved || now, progress: entry?.progress || 0 });
      } else if (type === "delete" && entry) {
        delete data.entries[id];
      } else if (type === "progress" && entry?.status) {
        check(Number.isFinite(action.value) && action.value >= 0 && action.value <= 1);
        entry.progress = action.value;
        entry.revision = crypto.randomUUID();
        if (action.value === 1 && entry.status === "unread") entry.status = "read";
        return { changed: true, result: entry.revision };
      } else throw new Error("记录已移除");
    }
    return { changed: true, result: true };
  }

  async function request(action) {
    const extension = typeof GM_getValue !== "function";
    const run = async () => {
      const get = async name => extension ? (await chrome.storage.local.get(name))[name] : GM_getValue(name, null);
      const set = async (name, value) => extension ? chrome.storage.local.set({ [name]: value }) : GM_setValue(name, value);
      const historyOnly = ["policy", "visit", "history", "clear-history"].includes(action.type);
      let visits = await get(visitKey);
      let saved;
      if (!visits || !historyOnly) saved = await get(key);
      if (!visits) {
        const { enabled, days, epoch, history } = { ...empty(), ...saved };
        visits = { enabled, days, epoch, history };
        if (extension && saved?.history) {
          // Replace the legacy blob atomically. Duplicating history temporarily
          // could exceed the storage quota and prevent opening the library.
          saved = { entries: saved.entries, template: saved.template };
          await chrome.storage.local.set({ [key]: saved, [visitKey]: visits });
        } else {
          // Userscript managers can write just one key at a time.
          await set(visitKey, visits);
        }
      }
      if (saved?.history) {
        saved = { entries: saved.entries, template: saved.template };
        await set(key, saved);
      }
      const data = { ...empty(), ...saved, ...visits, entries: { ...saved?.entries } };
      if (action.type === "progress" && data.entries[action.id]) data.entries[action.id] = { ...data.entries[action.id] };
      const { changed, result } = change(data, action, Date.now());
      if (changed) {
        const { history, enabled, days, epoch, entries, template } = data;
        if (historyOnly || action.type === "list") await set(visitKey, { history, enabled, days, epoch });
        else {
          const library = { entries, template };
          const size = bytes(library);
          if (size > 6 * 1024 * 1024 && (!saved || size > bytes(saved))) throw new Error("阅读库超过 6 MiB，请导出并清理后重试");
          await set(key, library);
        }
      }
      return result;
    };
    return globalThis.navigator?.locks ? navigator.locks.request(key, run) : run();
  }

  return { request };
})();
