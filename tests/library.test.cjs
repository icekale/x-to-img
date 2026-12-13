const assert = require("node:assert/strict");
const { test } = require("node:test");
const vm = require("node:vm");
const { readFileSync } = require("node:fs");
const { webcrypto } = require("node:crypto");
const source = readFileSync(require.resolve("../extension/library-store.js"), "utf8");

function setup() {
  const saved = new Map();
  let now = Date.now();
  const service = vm.runInNewContext(`${source}\nXinkLibraryStore`, {
    TextEncoder, Date: { now: () => now }, crypto: webcrypto,
    GM_getValue: key => structuredClone(saved.get(key)),
    GM_setValue: (key, next) => saved.set(key, structuredClone(next)),
  });
  return {
    request: (type, args) => service.request({ type, ...args }),
    advance(days) { now += days * 86400000; },
  };
}

test("history is opt-in, expiry works when paused and a stale visit cannot undo clear", async () => {
  const { request, advance } = setup();
  const post = { id: "101", text: "example" };
  assert.equal(await request("visit", { post, epoch: "" }), false);
  const { epoch } = await request("history", { enabled: true, days: 30 });
  await request("visit", { post, epoch });
  assert.equal((await request("list")).history["101"].text, "example");
  await request("clear-history");
  assert.equal(await request("visit", { post, epoch }), false);
  const next = await request("policy");
  await request("visit", { post, epoch: next.epoch });
  await request("history", { enabled: false, days: 7 });
  advance(7);
  assert.equal(Object.keys((await request("list")).history).length, 0);
});

test("read-later and saved metadata coexist, stale edits are rejected and import is atomic", async () => {
  const { request } = setup();
  const post = { id: "123", handle: "alice", text: "post", note: "first" };
  await request("save", { id: post.id, item: { ...post, starred: true, status: "" } });
  const initial = (await request("list")).entries["123"];
  await request("later", { post: { ...post, note: "" } });
  const current = (await request("list")).entries["123"];
  assert.equal(current.note, "first");
  assert.equal(current.starred, true);
  assert.equal(current.status, "unread");
  await assert.rejects(request("delete", initial), /记录已更新/);
  await request("progress", { id: current.id, revision: current.revision, value: 1 });
  assert.equal((await request("list")).entries["123"].status, "read");
  const added = { ...current, id: "124", url: "javascript:test()", unknown: "ignore" };
  const backup = { format: "xink-library-v1", entries: [current, added] };
  await assert.rejects(request("import", { backup: { ...backup, entries: [added, { id: "__proto__" }] } }));
  assert.equal((await request("list")).entries["124"], undefined);
  assert.equal(await request("import", { backup }), 1);
  const records = (await request("list")).entries;
  assert.equal(records["124"].url, "https://x.com/alice/status/124");
  assert.equal(records["124"].unknown, undefined);
  assert.equal(records["123"].status, "read");
});

test("worker serializes simultaneous saves, and a storage failure leaves the previous revision editable", async () => {
  let stored = {};
  let rejectWrite = false;
  let tail = Promise.resolve();
  const service = vm.runInNewContext(`${source}\nXinkLibraryStore`, {
    TextEncoder, crypto: webcrypto,
    navigator: { locks: { request(key, fn) {
      const result = tail.then(fn);
      tail = result.catch(() => {});
      return result;
    } } },
    chrome: { storage: { local: {
      get: async () => structuredClone(stored),
      set: async data => {
        if (rejectWrite) throw new Error("quota");
        Object.assign(stored, structuredClone(data));
      },
    } } },
  });
  const save = (id, note, revision) => service.request({ type: "save", id, revision, item: { id, note, starred: true, status: "" } });
  await Promise.all([save("1", "one"), save("2", "two")]);
  const { entries } = await service.request({ type: "list" });
  assert.equal(Object.keys(entries).length, 2);
  const original = entries["1"].revision;
  rejectWrite = true;
  await assert.rejects(save("1", "discarded", original), /quota/);
  rejectWrite = false;
  const writes = await Promise.allSettled([save("1", "third", original), save("1", "fourth", original)]);
  assert.deepEqual(writes.map(item => item.status), ["fulfilled", "rejected"]);
  assert.equal((await service.request({ type: "list" })).entries["1"].note, "third");
});
