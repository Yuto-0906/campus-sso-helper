(async function runMoodleAutoLogin() {
  "use strict";

  const core = globalThis.CampusSsoCore;
  if (!core || !globalThis.browser?.storage?.local) return;

  const path = location.pathname;
  const prefs = await browser.storage.local.get(["enabled", core.LEGACY_CLEANUP_KEY, ...core.LEGACY_STORAGE_KEYS]);

  const hasLegacyLocal = core.LEGACY_STORAGE_KEYS.some((key) => prefs[key] !== undefined);
  if (prefs[core.LEGACY_CLEANUP_KEY] !== true || hasLegacyLocal) {
    core.requestLegacyCredentialPurge(browser);
  }

  if (path.startsWith("/my/")) {
    await browser.storage.local.remove("flowStartedAt").catch(() => {});
    return;
  }

  if (path !== "/login/index.php" && path !== "/login/") return;
  if (!core.isExtensionEnabled(prefs)) return;

  const alreadyFailed = new URLSearchParams(location.search).has("errorcode");
  if (alreadyFailed) return;

  await browser.storage.local.set({ flowStartedAt: Date.now() });
  location.replace(core.MOODLE_SAML_LOGIN_URL);
})();
