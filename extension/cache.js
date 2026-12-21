// Page-local only. Each caller owns its cancellation, even for a shared request.
function createResultCache(limit) {
  const results = new Map();
  const pending = new Map();
  let enabled = true;

  function clear(next = enabled) {
    enabled = next;
    results.clear();
    // A request already on screen can finish, but cannot repopulate the cache.
    pending.clear();
  }

  function get(key) {
    const value = results.get(key);
    if (value !== undefined) {
      results.delete(key);
      results.set(key, value);
    }
    return value;
  }

  async function run(key, signal, produce, retry = false, onProgress) {
    signal.throwIfAborted();
    const update = value => {
      if (!signal.aborted) onProgress?.(value);
    };
    if (!enabled) return produce(signal, update);
    if (retry) results.delete(key);
    if (results.has(key)) return get(key);
    let entry = pending.get(key);
    if (!entry || retry || entry.controller.signal.aborted) {
      entry = { controller: new AbortController(), readers: new Set() };
      pending.set(key, entry);
      const report = value => {
        entry.progress = value;
        for (const reader of entry.readers) reader(value);
      };
      entry.promise = Promise.resolve().then(() => produce(entry.controller.signal, report)).then(value => {
        if (pending.get(key) === entry && !entry.controller.signal.aborted) {
          results.set(key, value);
          if (results.size > limit) results.delete(results.keys().next().value);
        }
        return value;
      }).finally(() => {
        if (pending.get(key) === entry) pending.delete(key);
      });
    }
    entry.readers.add(update);
    let cancel;
    const cancelled = new Promise((_, reject) => {
      cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, { once: true });
    });
    try {
      if (entry.progress !== undefined) update(entry.progress);
      return await Promise.race([entry.promise, cancelled]);
    } finally {
      signal.removeEventListener("abort", cancel);
      entry.readers.delete(update);
      if (!entry.readers.size && signal.aborted) entry.controller.abort();
    }
  }
  return { get, run, clear };
}

// A shared request may report many tokens in a frame. Each reader can cancel
// its own pending paint when a final result or a different provider takes over.
function streamPreview(render) {
  let frame = 0;
  let latest;
  return {
    update(text) {
      latest = text;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        render(latest);
      });
    },
    stop() { cancelAnimationFrame(frame); },
  };
}
