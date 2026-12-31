(function initCampusSsoCore(global) {
  "use strict";

  const WASEDA_TENANT_PATH = "/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2";
  const FLOW_TIMEOUT_MS = 120000;
  const MOODLE_HOME_URL = "https://wsdmoodle.waseda.jp/my/";
  const MOODLE_SAML_LOGIN_URL =
    "https://wsdmoodle.waseda.jp/auth/saml2/login.php?wants=https%3A%2F%2Fwsdmoodle.waseda.jp%2F&idp=121e9b976b7412d8aa5b4f7848701be6&passive=off";
  const LEGACY_CLEANUP_KEY = "legacyCredentialsPurged";
  const LEGACY_STORAGE_KEYS = ["password", "userId"];

  function isWasedaSamlUrl(url) {
    try {
      const parsed = new URL(url);
      return (
        parsed.protocol === "https:" &&
        parsed.hostname === "login.microsoftonline.com" &&
        parsed.pathname.toLowerCase().startsWith(WASEDA_TENANT_PATH)
      );
    } catch {
      return false;
    }
  }

  function isFlowActive(startedAt, now = Date.now()) {
    const value = Number(startedAt);
    return Number.isFinite(value) && value > 0 && now >= value && now - value <= FLOW_TIMEOUT_MS;
  }

  function isExtensionEnabled(prefs) {
    return prefs?.enabled !== false;
  }

  function isWasedaEmail(value) {
    const normalized = String(value ?? "").trim().toLowerCase();
    return /^[^\s@]+@(?:[a-z0-9-]+\.)*waseda\.jp$/.test(normalized);
  }

  function findSingleWasedaAccount(candidates) {
    if (!Array.isArray(candidates)) return null;
    const unique = new Map();
    for (const item of candidates) {
      const rawEmail = typeof item === "string" ? item : item?.email;
      const normalized = String(rawEmail ?? "").trim().toLowerCase();
      if (!isWasedaEmail(normalized)) continue;
      if (!unique.has(normalized)) {
        unique.set(normalized, item);
      }
    }
    if (unique.size !== 1) return null;
    return unique.values().next().value;
  }

  function isElementVisible(element) {
    if (!element) return false;
    if (element.hidden === true) return false;
    const type = typeof element.getAttribute === "function" ? element.getAttribute("type") : element.type;
    if (String(type ?? "").toLowerCase() === "hidden") return false;
    const ariaHidden = typeof element.getAttribute === "function" ? element.getAttribute("aria-hidden") : null;
    if (ariaHidden === "true") return false;
    if (element.style?.display === "none" || element.style?.visibility === "hidden") return false;
    if (element.classList && typeof element.classList.contains === "function" && element.classList.contains("moveOffScreen")) {
      return false;
    }
    return true;
  }

  function classifyMicrosoftPage(doc) {
    if (!doc || typeof doc.querySelector !== "function") return "none";
    const kmsiForm = doc.querySelector('form[action*="/kmsi"]');
    const yesButton = doc.querySelector("#idSIButton9");
    if (kmsiForm && isElementVisible(yesButton)) {
      return "kmsi";
    }

    const passwordInput = doc.querySelector('input[name="passwd"]');
    const loginInput = doc.querySelector('input[name="loginfmt"]');
    if (isElementVisible(passwordInput) || isElementVisible(loginInput)) {
      return "none";
    }

    const tile = doc.querySelector('[role="button"][data-test-id], #tilesHolder [data-test-id]');
    if (tile && isElementVisible(tile)) {
      return "accountPicker";
    }

    return "none";
  }

  async function requestLegacyCredentialPurge(api = global.browser) {
    if (!api?.runtime?.sendMessage) return { ok: false };
    try {
      return (await api.runtime.sendMessage({ type: "campus-sso:purge-legacy-credentials" })) ?? { ok: false };
    } catch {
      return { ok: false };
    }
  }

  const exported = {
    WASEDA_TENANT_PATH,
    FLOW_TIMEOUT_MS,
    MOODLE_HOME_URL,
    MOODLE_SAML_LOGIN_URL,
    LEGACY_CLEANUP_KEY,
    LEGACY_STORAGE_KEYS,
    isWasedaSamlUrl,
    isFlowActive,
    isExtensionEnabled,
    isWasedaEmail,
    findSingleWasedaAccount,
    isElementVisible,
    classifyMicrosoftPage,
    requestLegacyCredentialPurge,
  };

  global.CampusSsoCore = exported;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : self);
