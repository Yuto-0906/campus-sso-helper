"use strict";

const NATIVE_APP_ID = "jp.yuto.campusssohelper";
const LEGACY_CLEANUP_KEY = "legacyCredentialsPurged";
const LEGACY_STORAGE_KEYS = ["password", "userId"];

let cleanupQueue = Promise.resolve();

function isAuthorizedCleanupSender(sender) {
  if (!sender) return false;
  if (sender.id && browser.runtime?.id && sender.id !== browser.runtime.id) {
    return false;
  }
  const sourceURL = sender.url || sender.tab?.url;
  if (!sourceURL) return false;
  if (browser.runtime?.getURL && sourceURL === browser.runtime.getURL("popup/popup.html")) {
    return true;
  }
  try {
    return new URL(sourceURL).origin === "https://wsdmoodle.waseda.jp";
  } catch {
    return false;
  }
}

async function purgeLegacyCredentials() {
  const storage = browser.storage?.local;
  let removedLocal = false;
  let alreadyPurged = false;

  if (storage?.get) {
    const saved = (await storage.get([LEGACY_CLEANUP_KEY, ...LEGACY_STORAGE_KEYS])) ?? {};
    alreadyPurged = saved[LEGACY_CLEANUP_KEY] === true;
    const presentKeys = LEGACY_STORAGE_KEYS.filter((key) => saved[key] !== undefined);
    if (presentKeys.length > 0 && storage.remove) {
      await storage.remove(presentKeys);
      removedLocal = true;
    }
  }

  if (alreadyPurged && !removedLocal) {
    return { ok: true, purged: true, removedLocal: false, removedKeychain: false, skippedNative: true };
  }

  let removedKeychain = false;
  let nativeOk = false;
  if (browser.runtime?.sendNativeMessage) {
    try {
      const nativeResult = await browser.runtime.sendNativeMessage(NATIVE_APP_ID, {
        type: "campus-sso:credentials-native",
        action: "purge",
      });
      nativeOk = Boolean(nativeResult?.ok);
      removedKeychain = Boolean(nativeResult?.removed);
    } catch {
      nativeOk = false;
    }
  } else {
    nativeOk = true;
  }

  if (nativeOk && storage?.set) {
    await storage.set({ [LEGACY_CLEANUP_KEY]: true });
  }

  return {
    ok: nativeOk,
    purged: nativeOk,
    removedLocal,
    removedKeychain,
    skippedNative: false,
  };
}

function enqueueLegacyPurge() {
  const run = cleanupQueue.then(() => purgeLegacyCredentials());
  cleanupQueue = run.catch(() => undefined);
  return run;
}

// The content script can read Moodle's DOM, while the extension background has
// the host permission needed to request Waseda's separate syllabus origin.
browser.runtime.onMessage.addListener(async (message, sender) => {
  if (message?.type === "campus-sso:purge-legacy-credentials") {
    if (!isAuthorizedCleanupSender(sender)) {
      return { ok: false, error: "許可されていないページからの要求です。" };
    }
    return enqueueLegacyPurge();
  }

  if (message?.type === "campus-sso:credentials") {
    return { ok: false, error: "このバージョンでは資格情報の保存と読み出しを廃止しました。" };
  }

  if (message?.type !== "campus-sso:syllabus-request") return undefined;

  const sourceURL = sender?.url || sender?.tab?.url;
  let source;
  try { source = new URL(sourceURL); } catch (_) { /* Reject below. */ }
  if (source?.origin !== "https://wsdmoodle.waseda.jp") {
    return { ok: false, error: "許可されていないページからの要求です。" };
  }

  if (typeof message.path !== "string") return { ok: false, error: "URLが正しくありません。" };
  let url;
  try { url = new URL(message.path, "https://www.wsl.waseda.jp"); } catch (_) {
    return { ok: false, error: "URLが正しくありません。" };
  }
  const allowedPaths = new Set(["/syllabus/index.php", "/syllabus/JAA102.php", "/syllabus/JAA104.php"]);
  if (url.origin !== "https://www.wsl.waseda.jp" || !allowedPaths.has(url.pathname)) {
    return { ok: false, error: "許可されていないシラバスURLです。" };
  }

  const options = { credentials: "include", redirect: "follow" };
  if (message.fields && url.pathname === "/syllabus/index.php") {
    const form = new FormData();
    for (const pair of message.fields) {
      if (!Array.isArray(pair) || pair.length !== 2 ||
          typeof pair[0] !== "string" || typeof pair[1] !== "string") {
        return { ok: false, error: "検索条件が正しくありません。" };
      }
      form.append(pair[0], pair[1]);
    }
    options.method = "POST";
    options.body = form;
  }

  let response;
  try {
    response = await fetch(url.href, options);
  } catch (error) {
    // Safari on iPhone can reject extension-background requests even when the
    // syllabus page itself opens normally. The containing app can fetch it.
    try {
      const request = {
        type: "campus-sso:syllabus-native",
        path: `${url.pathname}${url.search}`,
      };
      if (message.fields) request.fields = message.fields;
      const native = await browser.runtime.sendNativeMessage(NATIVE_APP_ID, request);
      if (native?.ok && typeof native.html === "string") return { ...native, transport: "native" };
      return { ok: false, error: `シラバスを取得できませんでした: ${error.message}。代替取得: ${native?.error || "応答なし"}` };
    } catch (nativeError) {
      return { ok: false, error: `シラバスを取得できませんでした: ${error.message}。代替取得: ${nativeError.message}` };
    }
  }
  if (!response.ok) return { ok: false, error: `シラバスの応答: HTTP ${response.status}` };
  return { ok: true, html: await response.text(), transport: "web" };
});

if (browser.storage?.local) {
  browser.runtime?.onInstalled?.addListener(() => {
    enqueueLegacyPurge().catch(() => {});
  });
  browser.runtime?.onStartup?.addListener(() => {
    enqueueLegacyPurge().catch(() => {});
  });
}
