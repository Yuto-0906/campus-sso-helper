(function initializeCore(root, factory) {
  const api = factory();
  root.WasedaMoodleAutoLoginCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis, function createCore() {
  "use strict";

  const WASEDA_TENANT_PATH = "/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2";
  const FLOW_TIMEOUT_MS = 2 * 60 * 1000;
  const STORAGE_KEYS = Object.freeze({
    enabled: "enabled",
    userId: "userId",
    flowStartedAt: "flowStartedAt",
  });
  const MOODLE_HOME_URL = "https://wsdmoodle.waseda.jp/my/";
  const MOODLE_SAML_LOGIN_URL =
    "https://wsdmoodle.waseda.jp/auth/saml2/login.php?wants=https%3A%2F%2Fwsdmoodle.waseda.jp%2F&idp=fcc52c5d2e034b1803ea1932ae2678b0&passive=off";

  function isWasedaSamlUrl(href) {
    try {
      const url = new URL(href);
      return (
        url.hostname === "login.microsoftonline.com" &&
        url.pathname.toLowerCase() === WASEDA_TENANT_PATH &&
        url.searchParams.has("SAMLRequest") &&
        url.searchParams.has("RelayState")
      );
    } catch {
      return false;
    }
  }

  function isFlowActive(startedAt, now = Date.now()) {
    const timestamp = Number(startedAt);
    return Number.isFinite(timestamp) && timestamp > 0 && now - timestamp >= 0 && now - timestamp <= FLOW_TIMEOUT_MS;
  }

  function isExtensionEnabled(value) {
    return value !== false;
  }

  function isWasedaEmail(value) {
    if (typeof value !== "string") return false;
    const trimmed = value.trim().toLowerCase();
    const atIndex = trimmed.lastIndexOf("@");
    if (atIndex <= 0) return false;
    const domain = trimmed.slice(atIndex + 1);
    return domain === "waseda.jp" || domain.endsWith(".waseda.jp");
  }

  function findSingleWasedaAccount(accounts) {
    if (!Array.isArray(accounts)) return null;
    const matches = accounts.filter((item) => {
      const candidate = typeof item === "string" ? item : item?.email;
      return isWasedaEmail(candidate);
    });
    return matches.length === 1 ? matches[0] : null;
  }

  function classifyMicrosoftPage(state, options = {}) {
    if (!state) return null;
    if (options.hasCredentials) {
      if (state.accountTile) return "account";
      if (state.passwordInput && state.submitButton && !state.hasPasswordError) return "password";
      if (state.emailInput && state.submitButton && !state.hasEmailError) return "email";
      if (state.otherAccountTile) return "otherAccount";
      if (state.kmsiForm && state.kmsiYesButton) return "kmsi";
      return null;
    }
    if (state.passwordInput || state.emailInput) return null;
    if (state.kmsiForm && state.kmsiYesButton) return "kmsi";
    if (state.wasedaAccountTile) return "accountPicker";
    return null;
  }

  async function credentialRequest(action, values = {}) {
    const result = await globalThis.browser.runtime.sendMessage({
      type: "campus-sso:credentials",
      action,
      ...values,
    });
    if (!result?.ok) {
      throw new Error(result?.error || "Keychainを利用できません。Safariを再読み込みしてください。");
    }
    return result;
  }

  return Object.freeze({
    FLOW_TIMEOUT_MS,
    STORAGE_KEYS,
    MOODLE_HOME_URL,
    MOODLE_SAML_LOGIN_URL,
    classifyMicrosoftPage,
    credentialRequest,
    findSingleWasedaAccount,
    isExtensionEnabled,
    isFlowActive,
    isWasedaEmail,
    isWasedaSamlUrl,
  });
});
