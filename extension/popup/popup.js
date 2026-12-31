(async function initPopup() {
  "use strict";

  const core = globalThis.CampusSsoCore;
  const enabledInput = document.getElementById("enabled");
  const openMoodleButton = document.getElementById("open-moodle");
  const clearTimetableButton = document.getElementById("clear-timetable");
  const statusEl = document.getElementById("status");

  function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle("error", isError);
  }

  async function purgeLegacyIfNeeded(saved) {
    if (!core) return;
    const hasLegacyLocal = core.LEGACY_STORAGE_KEYS.some((key) => saved[key] !== undefined);
    if (saved[core.LEGACY_CLEANUP_KEY] !== true || hasLegacyLocal) {
      await core.requestLegacyCredentialPurge(browser);
    }
  }

  try {
    const keys = core
      ? ["enabled", core.LEGACY_CLEANUP_KEY, ...core.LEGACY_STORAGE_KEYS]
      : ["enabled"];
    const saved = await browser.storage.local.get(keys);
    enabledInput.checked = core ? core.isExtensionEnabled(saved) : saved.enabled !== false;
    await purgeLegacyIfNeeded(saved);
  } catch {
    setStatus("設定を読み込めませんでした。", true);
  }

  enabledInput.addEventListener("change", async () => {
    const enabled = Boolean(enabledInput.checked);
    try {
      await browser.storage.local.set({ enabled });
      if (!enabled) {
        await browser.storage.local.remove("flowStartedAt").catch(() => {});
      }
      setStatus(enabled ? "ログイン補助をオンにしました。" : "ログイン補助をオフにしました。");
    } catch {
      enabledInput.checked = !enabled;
      setStatus("設定を保存できませんでした。", true);
    }
  });

  openMoodleButton.addEventListener("click", async () => {
    const url = core?.MOODLE_HOME_URL || "https://wsdmoodle.waseda.jp/my/";
    try {
      if (browser.tabs?.create) {
        await browser.tabs.create({ url });
        window.close();
        return;
      }
    } catch {
      // Fallback to window.open below.
    }
    window.open(url, "_blank", "noopener,noreferrer");
  });

  clearTimetableButton.addEventListener("click", async () => {
    if (!window.confirm("この端末に保存されている時間割データを削除しますか？")) return;
    try {
      const all = await browser.storage.local.get(null);
      const timetableKeys = Object.keys(all).filter((key) => key.startsWith("timetable:"));
      if (timetableKeys.length > 0) {
        await browser.storage.local.remove(timetableKeys);
      }
      setStatus("時間割データを削除しました。");
    } catch {
      setStatus("時間割データを削除できませんでした。", true);
    }
  });
})();
