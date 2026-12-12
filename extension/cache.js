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

  async function run(key, signal, produce, retry = false) {
    signal.throwIfAborted();
    if (!enabled) return produce(signal);
    if (retry) results.delete(key);
    if (results.has(key)) return get(key);
    let entry = pending.get(key);
    if (!entry || retry || entry.controller.signal.aborted) {
      entry = { controller: new AbortController(), readers: 0 };
      pending.set(key, entry);
      entry.promise = Promise.resolve().then(() => produce(entry.controller.signal)).then(value => {
        if (pending.get(key) === entry && !entry.controller.signal.aborted) {
          results.set(key, value);
          if (results.size > limit) results.delete(results.keys().next().value);
        }
        return value;
      }).finally(() => {
        if (pending.get(key) === entry) pending.delete(key);
      });
    }
    entry.readers++;
    let cancel;
    const cancelled = new Promise((_, reject) => {
      cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, { once: true });
    });
    try {
      return await Promise.race([entry.promise, cancelled]);
    } finally {
      signal.removeEventListener("abort", cancel);
      if (--entry.readers === 0 && signal.aborted) entry.controller.abort();
    }
  }
  return { get, run, clear };
}
