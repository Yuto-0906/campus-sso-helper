(async function initializePopup() {
  "use strict";

  const core = globalThis.WasedaMoodleAutoLoginCore;
  const api = globalThis.browser;
  const form = document.getElementById("settings-form");
  const enabledInput = document.getElementById("enabled");
  const userIdInput = document.getElementById("user-id");
  const passwordInput = document.getElementById("password");
  const passwordNote = document.getElementById("password-note");
  const status = document.getElementById("status");
  const openMoodleButton = document.getElementById("open-moodle");
  const clearCredentialsButton = document.getElementById("clear-credentials");
  const clearTimetableButton = document.getElementById("clear-timetable");

  if (!core || !api?.storage?.local) {
    status.textContent = "Safari拡張機能APIを利用できません。";
    status.classList.add("error");
    return;
  }

  let hasPassword = false;

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
  }

  function syncPasswordField(noteText) {
    passwordInput.placeholder = hasPassword ? "変更するときだけ入力" : "MyWasedaのパスワード";
    passwordNote.textContent = noteText;
  }

  async function loadSettings() {
    const settings = await core.credentialRequest("status");
    enabledInput.checked = core.isExtensionEnabled(settings.enabled);
    userIdInput.value = settings.userId ?? "";
    hasPassword = Boolean(settings.hasPassword);
    syncPasswordField(
      hasPassword ? "パスワードは端末のキーチェーンに保存済みです。変更しない場合は空欄のまま保存できます。" : ""
    );
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const userId = userIdInput.value.trim();
    const password = passwordInput.value;

    if (password && !userId) {
      showStatus("メールアドレスも入力してください。", true);
      return;
    }
    if (userId && !password && !hasPassword) {
      showStatus("自動入力を使うにはパスワードも入力してください。", true);
      return;
    }

    try {
      const saved = await core.credentialRequest("save", {
        enabled: enabledInput.checked,
        userId,
        password,
      });
      hasPassword = Boolean(saved.hasPassword);
      passwordInput.value = "";
      syncPasswordField(hasPassword ? "パスワードを端末のキーチェーンに保存しました。" : "");
      showStatus("保存しました。");
    } catch (error) {
      showStatus(error.message, true);
    }
  });

  openMoodleButton.addEventListener("click", async () => {
    await api.tabs.create({ url: core.MOODLE_HOME_URL });
    window.close();
  });

  async function removeTimetableData() {
    const all = await api.storage.local.get(null);
    const keys = Object.keys(all).filter((key) => key.startsWith("csh-timetable-v1:"));
    if (keys.length) await api.storage.local.remove(keys);
  }

  clearCredentialsButton.addEventListener("click", async () => {
    try {
      await core.credentialRequest("clear");
    } catch (error) {
      showStatus(error.message, true);
      return;
    }
    userIdInput.value = "";
    passwordInput.value = "";
    hasPassword = false;
    syncPasswordField("");
    showStatus("保存したログイン情報を削除しました。");
  });

  clearTimetableButton.addEventListener("click", async () => {
    await removeTimetableData();
    showStatus("時間割を削除しました。Moodleを開き直すと自動で読み込まれます。");
  });

  try {
    await loadSettings();
  } catch (error) {
    showStatus(error.message, true);
  }
})();
