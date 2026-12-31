"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const backgroundSource = fs.readFileSync(
  path.join(__dirname, "..", "extension", "syllabus-background.js"),
  "utf8"
);

function loadBackground(initialStorage = {}, initialKeychain = null) {
  let listener = null;
  const storage = { ...initialStorage };
  let keychainPassword = initialKeychain;
  const nativeCalls = [];

  const browser = {
    runtime: {
      id: "ext-test-id",
      getURL(p) {
        return `safari-web-extension://ext-test-id/${p}`;
      },
      onMessage: {
        addListener(fn) {
          listener = fn;
        },
      },
      async sendNativeMessage(appId, message) {
        nativeCalls.push({ appId, message: { ...message } });
        if (message.type !== "campus-sso:credentials-native") {
          return { ok: false, error: "unexpected" };
        }
        if (message.action === "status") {
          return { ok: true, hasPassword: keychainPassword !== null };
        }
        if (message.action === "get") {
          return { ok: true, password: keychainPassword ?? "" };
        }
        if (message.action === "set") {
          keychainPassword = message.password;
          return { ok: true, hasPassword: true };
        }
        if (message.action === "remove") {
          keychainPassword = null;
          return { ok: true, hasPassword: false };
        }
        return { ok: false, error: "unknown" };
      },
    },
    storage: {
      local: {
        async get(keys) {
          if (keys == null) return { ...storage };
          const list = Array.isArray(keys) ? keys : [keys];
          const out = {};
          for (const key of list) {
            if (Object.prototype.hasOwnProperty.call(storage, key)) out[key] = storage[key];
          }
          return out;
        },
        async set(values) {
          Object.assign(storage, values);
        },
        async remove(keys) {
          for (const key of Array.isArray(keys) ? keys : [keys]) {
            delete storage[key];
          }
        },
      },
    },
  };

  vm.runInNewContext(backgroundSource, { browser, URL, FormData, fetch: async () => ({ ok: true, text: async () => "" }) });
  return {
    send: (message, sender) => listener(message, sender),
    storage,
    getKeychain: () => keychainPassword,
    nativeCalls,
    popupSender: { id: "ext-test-id", url: "safari-web-extension://ext-test-id/popup/popup.html" },
    microsoftSender: { id: "ext-test-id", url: "https://login.microsoftonline.com/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2" },
    moodleSender: { id: "ext-test-id", url: "https://wsdmoodle.waseda.jp/login/index.php" },
  };
}

test("popup can save enabled toggle without entering credentials (opt-in)", async () => {
  const env = loadBackground();
  const res = await env.send(
    { type: "campus-sso:credentials", action: "save", enabled: false, userId: "", password: "" },
    env.popupSender
  );
  assert.equal(res.ok, true);
  assert.equal(res.enabled, false);
  assert.equal(res.hasPassword, false);
  assert.equal(env.storage.enabled, false);
  assert.equal(env.getKeychain(), null);
});

test("popup stores password only in native Keychain and never in extension storage", async () => {
  const env = loadBackground();
  const res = await env.send(
    {
      type: "campus-sso:credentials",
      action: "save",
      enabled: true,
      userId: "student@akane.waseda.jp",
      password: "secret-password",
    },
    env.popupSender
  );
  assert.equal(res.ok, true);
  assert.equal(res.hasPassword, true);
  assert.equal(env.storage.userId, "student@akane.waseda.jp");
  assert.equal(Object.prototype.hasOwnProperty.call(env.storage, "password"), false);
  assert.equal(env.getKeychain(), "secret-password");
});

test("save rejects incomplete credential combinations and email change without password", async () => {
  const env = loadBackground();
  const noPw = await env.send(
    { type: "campus-sso:credentials", action: "save", enabled: true, userId: "a@waseda.jp", password: "" },
    env.popupSender
  );
  assert.equal(noPw.ok, false);

  const noEmail = await env.send(
    { type: "campus-sso:credentials", action: "save", enabled: true, userId: "", password: "pw" },
    env.popupSender
  );
  assert.equal(noEmail.ok, false);

  await env.send(
    { type: "campus-sso:credentials", action: "save", enabled: true, userId: "a@waseda.jp", password: "pw1" },
    env.popupSender
  );
  const changedEmailNoPw = await env.send(
    { type: "campus-sso:credentials", action: "save", enabled: true, userId: "b@waseda.jp", password: "" },
    env.popupSender
  );
  assert.equal(changedEmailNoPw.ok, false);
});

test("login only releases password to Microsoft origin during an active enabled flow", async () => {
  const env = loadBackground(
    { enabled: true, userId: "a@waseda.jp", flowStartedAt: Date.now() },
    "secret-pw"
  );
  const ok = await env.send({ type: "campus-sso:credentials", action: "login" }, env.microsoftSender);
  assert.equal(ok.ok, true);
  assert.equal(ok.password, "secret-pw");

  const fromMoodle = await env.send({ type: "campus-sso:credentials", action: "login" }, env.moodleSender);
  assert.equal(fromMoodle.ok, false);

  env.storage.flowStartedAt = Date.now() - 130_000;
  const expired = await env.send({ type: "campus-sso:credentials", action: "login" }, env.microsoftSender);
  assert.equal(expired.ok, false);

  env.storage.flowStartedAt = Date.now();
  env.storage.enabled = false;
  const disabled = await env.send({ type: "campus-sso:credentials", action: "login" }, env.microsoftSender);
  assert.equal(disabled.ok, false);
});

test("clear removes Keychain password and stored userId while preserving enabled switch", async () => {
  const env = loadBackground(
    { enabled: true, userId: "a@waseda.jp", flowStartedAt: Date.now() },
    "secret-pw"
  );
  const fromMicrosoft = await env.send({ type: "campus-sso:credentials", action: "clear" }, env.microsoftSender);
  assert.equal(fromMicrosoft.ok, false);

  const cleared = await env.send({ type: "campus-sso:credentials", action: "clear" }, env.popupSender);
  assert.equal(cleared.ok, true);
  assert.equal(cleared.hasPassword, false);
  assert.equal(env.getKeychain(), null);
  assert.equal(env.storage.userId, undefined);
  assert.equal(env.storage.enabled, true);
});
