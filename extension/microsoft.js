(async function handleMicrosoftLogin() {
  "use strict";

  const core = globalThis.WasedaMoodleAutoLoginCore;
  const api = globalThis.browser;
  if (!core || !api?.storage?.local) return;

  const settings = await api.storage.local.get([
    core.STORAGE_KEYS.enabled,
    core.STORAGE_KEYS.userId,
    core.STORAGE_KEYS.flowStartedAt,
  ]);

  if (!core.isExtensionEnabled(settings.enabled)) return;
  if (!core.isFlowActive(settings.flowStartedAt)) {
    await api.storage.local.remove(core.STORAGE_KEYS.flowStartedAt);
    return;
  }

  const tabFlowKey = "wasedaMoodleAutoLoginStartedAt";
  if (core.isWasedaSamlUrl(location.href)) {
    sessionStorage.setItem(tabFlowKey, String(settings.flowStartedAt));
  }
  if (!core.isFlowActive(sessionStorage.getItem(tabFlowKey))) return;

  const userId = typeof settings.userId === "string" ? settings.userId.trim() : "";
  let password = "";
  if (userId) {
    try {
      const secret = await core.credentialRequest("login");
      if (typeof secret.password === "string" && secret.password) {
        password = secret.password;
      }
    } catch (_) {
      password = "";
    }
  }
  const hasCredentials = Boolean(userId && password);
  const handledSteps = new Set();

  function setInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    if (setter) setter.call(input, value);
    else input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function isVisible(element) {
    if (!element) return false;
    const style = window.getComputedStyle(element);
    return style.display !== "none" && style.visibility !== "hidden" && element.offsetParent !== null;
  }

  function hasVisibleError(id) {
    const element = document.getElementById(id);
    return Boolean(element && isVisible(element) && element.textContent?.trim());
  }

  function isDisabled(element) {
    return (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) && element.disabled;
  }

  function scheduleClick(step, element, prepare) {
    if (!element || handledSteps.has(step) || isDisabled(element)) return;
    handledSteps.add(step);
    prepare?.();
    window.setTimeout(() => {
      if (document.contains(element) && !isDisabled(element)) {
        element.click();
      } else {
        handledSteps.delete(step);
      }
    }, 150);
  }

  function readPageState() {
    const tiles = Array.from(document.querySelectorAll('[role="button"][data-test-id]'));
    const normalizedUserId = userId.toLowerCase();
    const accountTile = normalizedUserId
      ? tiles.find((element) => (element.getAttribute("data-test-id") || "").trim().toLowerCase() === normalizedUserId) || null
      : null;
    const singleWaseda = core.findSingleWasedaAccount(
      tiles.map((element) => ({ email: element.getAttribute("data-test-id") || "", element })),
    );
    const passwordInput = document.querySelector('input[name="passwd"]');
    const emailInput = document.querySelector('input[name="loginfmt"]');
    return {
      accountTile,
      wasedaAccountTile: singleWaseda ? singleWaseda.element : null,
      otherAccountTile: document.getElementById("otherTile"),
      passwordInput: isVisible(passwordInput) ? passwordInput : null,
      loginInput: document.querySelector('input[name="login"]'),
      emailInput: isVisible(emailInput) ? emailInput : null,
      submitButton: document.getElementById("idSIButton9"),
      kmsiForm: document.querySelector('form[action*="/kmsi"]'),
      kmsiYesButton: document.getElementById("idSIButton9"),
      hasPasswordError: hasVisibleError("passwordError"),
      hasEmailError: hasVisibleError("usernameError"),
    };
  }

  function proceed() {
    const state = readPageState();
    const step = core.classifyMicrosoftPage(state, { hasCredentials });

    if (step === "account") {
      scheduleClick(step, state.accountTile);
      return;
    }

    if (step === "accountPicker") {
      scheduleClick(step, state.wasedaAccountTile);
      return;
    }

    if (step === "password") {
      scheduleClick(step, state.submitButton, () => {
        if (state.loginInput) setInputValue(state.loginInput, userId);
        if (state.emailInput) setInputValue(state.emailInput, userId);
        setInputValue(state.passwordInput, password);
      });
      return;
    }

    if (step === "email") {
      scheduleClick(step, state.submitButton, () => setInputValue(state.emailInput, userId));
      return;
    }

    if (step === "otherAccount") {
      scheduleClick(step, state.otherAccountTile);
      return;
    }

    if (step === "kmsi") {
      api.storage.local.remove(core.STORAGE_KEYS.flowStartedAt);
      sessionStorage.removeItem(tabFlowKey);
      scheduleClick(step, state.kmsiYesButton);
    }
  }

  const observer = new MutationObserver(proceed);
  observer.observe(document, { attributes: true, childList: true, subtree: true });
  proceed();
})();
