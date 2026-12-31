const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

function fixture(initial = {}, { hasLegacyKeychain = true, nativeFailure = false } = {}) {
  const saved = { ...initial };
  let keychainPresent = hasLegacyKeychain;
  let listener;
  const calls = [];
  const runtime = {
    id: "test-extension",
    getURL: (path) => `safari-web-extension://test/${path}`,
    onMessage: { addListener(callback) { listener = callback; } },
    async sendNativeMessage(appId, request) {
      calls.push({ appId, request });
      if (nativeFailure) throw new Error("native unavailable");
      if (request.type === "campus-sso:credentials-native" && request.action === "purge") {
        const removed = keychainPresent;
        keychainPresent = false;
        return { ok: true, purged: true, removed };
      }
      return { ok: false, error: "unsupported" };
    },
  };
  const storage = {
    local: {
      async get(keys) {
        return Object.fromEntries(
          (typeof keys === "string" ? [keys] : keys).map((key) => [key, saved[key]])
        );
      },
      async set(values) {
        Object.assign(saved, values);
      },
      async remove(keys) {
        for (const key of typeof keys === "string" ? [keys] : keys) delete saved[key];
      },
    },
  };
  vm.runInNewContext(fs.readFileSync("extension/syllabus-background.js", "utf8"), {
    browser: { runtime, storage },
    URL,
    FormData,
    fetch() {
      throw new Error("Credential cleanup must not use the network");
    },
  });
  return {
    saved,
    calls,
    hasKeychain: () => keychainPresent,
    send: (message, sender) => listener(message, sender),
  };
}

const popup = { id: "test-extension", url: "safari-web-extension://test/popup/popup.html" };
const moodle = { id: "test-extension", url: "https://wsdmoodle.waseda.jp/my/" };
const microsoft = { id: "test-extension", url: "https://login.microsoftonline.com/common/login" };

test("旧版のローカル資格情報とKeychainパスワードを自動削除し，完了後は再実行を省略する", async () => {
  const f = fixture({
    enabled: true,
    userId: "student@fuji.waseda.jp",
    password: "legacy-password",
    "timetable:123": { kept: true },
  });

  const first = await f.send({ type: "campus-sso:purge-legacy-credentials" }, moodle);
  assert.equal(first.ok, true);
  assert.equal(first.purged, true);
  assert.equal(first.removedLocal, true);
  assert.equal(first.removedKeychain, true);
  assert.equal(Object.hasOwn(f.saved, "password"), false);
  assert.equal(Object.hasOwn(f.saved, "userId"), false);
  assert.equal(f.saved.enabled, true);
  assert.deepEqual(f.saved["timetable:123"], { kept: true });
  assert.equal(f.saved.legacyCredentialsPurged, true);
  assert.equal(f.hasKeychain(), false);
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].appId, "jp.yuto.campusssohelper");
  assert.deepEqual({ ...f.calls[0].request }, { type: "campus-sso:credentials-native", action: "purge" });

  const second = await f.send({ type: "campus-sso:purge-legacy-credentials" }, popup);
  assert.equal(second.ok, true);
  assert.equal(second.skippedNative, true);
  assert.equal(f.calls.length, 1);
});

test("ネイティブ削除に失敗した場合は完了フラグを立てず次回再試行できる", async () => {
  const f = fixture({ userId: "student@fuji.waseda.jp", password: "legacy-password" }, { nativeFailure: true });
  const response = await f.send({ type: "campus-sso:purge-legacy-credentials" }, popup);
  assert.equal(response.ok, false);
  assert.equal(Object.hasOwn(f.saved, "password"), false);
  assert.equal(Object.hasOwn(f.saved, "userId"), false);
  assert.equal(f.saved.legacyCredentialsPurged, undefined);
});

test("廃止された資格情報APIはどの送信元からも拒否しネイティブ呼び出しを行わない", async () => {
  const f = fixture({ enabled: true });
  for (const [action, sender] of [
    ["status", popup],
    ["save", popup],
    ["login", microsoft],
    ["clear", popup],
    ["get", moodle],
  ]) {
    const response = await f.send({ type: "campus-sso:credentials", action }, sender);
    assert.equal(response.ok, false);
  }
  assert.equal(f.calls.length, 0);
});

test("外部サイトや別拡張からのクリーンアップ要求は拒否する", async () => {
  const f = fixture({ userId: "student@fuji.waseda.jp" });
  for (const sender of [
    { url: "https://example.com/" },
    microsoft,
    { ...popup, id: "other-extension" },
  ]) {
    const response = await f.send({ type: "campus-sso:purge-legacy-credentials" }, sender);
    assert.equal(response.ok, false);
  }
  assert.equal(f.calls.length, 0);
});
