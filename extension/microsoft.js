(async function runMicrosoftLoginHelper() {
  "use strict";

  const core = globalThis.CampusSsoCore;
  if (!core || !globalThis.browser?.storage?.local) return;
  if (location.hostname !== "login.microsoftonline.com") return;

  const SESSION_FLOW_KEY = "campusSsoWasedaFlow";
  const prefs = await browser.storage.local.get(["enabled", "flowStartedAt"]);
  if (!core.isExtensionEnabled(prefs)) return;

  let flowValid = false;
  try {
    const existing = Number(sessionStorage.getItem(SESSION_FLOW_KEY) || "0");
    if (core.isFlowActive(existing)) {
      flowValid = true;
    } else if (core.isWasedaSamlUrl(location.href) && core.isFlowActive(prefs.flowStartedAt)) {
      sessionStorage.setItem(SESSION_FLOW_KEY, String(prefs.flowStartedAt));
      flowValid = true;
    }
  } catch {
    flowValid = core.isWasedaSamlUrl(location.href) && core.isFlowActive(prefs.flowStartedAt);
  }
  if (!flowValid) {
    if (!core.isFlowActive(prefs.flowStartedAt)) {
      await browser.storage.local.remove("flowStartedAt").catch(() => {});
    }
    return;
  }

  const handledSteps = new Set();
  let stopped = false;
  let observer = null;
  let timer = null;

  function finishFlow() {
    stopped = true;
    observer?.disconnect();
    if (timer) clearInterval(timer);
    try {
      sessionStorage.removeItem(SESSION_FLOW_KEY);
    } catch {
      // Ignore storage access restrictions.
    }
    browser.storage.local.remove("flowStartedAt").catch(() => {});
  }

  function hasExpired() {
    try {
      const startedAt = Number(sessionStorage.getItem(SESSION_FLOW_KEY) || prefs.flowStartedAt || "0");
      return !core.isFlowActive(startedAt);
    } catch {
      return !core.isFlowActive(prefs.flowStartedAt);
    }
  }

  function isDisabled(element) {
    return (element instanceof HTMLButtonElement || element instanceof HTMLInputElement) && element.disabled;
  }

  function scheduleClick(stepKey, element, onBeforeClick) {
    if (!element || handledSteps.has(stepKey) || isDisabled(element)) return;
    handledSteps.add(stepKey);
    window.setTimeout(() => {
      if (document.contains(element) && core.isElementVisible(element) && !isDisabled(element)) {
        onBeforeClick?.();
        element.click();
      } else {
        handledSteps.delete(stepKey);
      }
    }, 150);
  }

  function step() {
    if (stopped) return;
    if (hasExpired()) {
      finishFlow();
      return;
    }

    const page = core.classifyMicrosoftPage(document);
    if (page === "accountPicker") {
      const nodes = Array.from(
        document.querySelectorAll('[role="button"][data-test-id], #tilesHolder [data-test-id]')
      ).filter((node) => core.isElementVisible(node));
      const candidates = nodes.map((element) => ({
        email: element.getAttribute("data-test-id") || "",
        element,
      }));
      const single = core.findSingleWasedaAccount(candidates);
      if (single?.element) {
        scheduleClick("accountPicker", single.element);
      }
      return;
    }

    if (page === "kmsi") {
      const yesButton = document.querySelector("#idSIButton9");
      if (yesButton && core.isElementVisible(yesButton) && !isDisabled(yesButton)) {
        scheduleClick("kmsi", yesButton, () => finishFlow());
      }
    }
  }

  observer = new MutationObserver(() => step());
  observer.observe(document, { childList: true, subtree: true, attributes: true });
  timer = setInterval(step, 400);
  step();
})();
