const assert = require("node:assert/strict");
const test = require("node:test");
const core = require("../extension/core.js");

function makeElement({ visible = true, type = "", hidden = false, ariaHidden = null, moveOffScreen = false } = {}) {
  return {
    hidden,
    type,
    style: { display: visible ? "" : "none", visibility: visible ? "" : "hidden" },
    classList: { contains: (name) => moveOffScreen && name === "moveOffScreen" },
    getAttribute(name) {
      if (name === "type") return type;
      if (name === "aria-hidden") return ariaHidden;
      return null;
    },
  };
}

function makeDoc(map) {
  return {
    querySelector(selector) {
      return map[selector] ?? null;
    },
  };
}

test("早稲田大学のメールアドレス判定", () => {
  assert.equal(core.isWasedaEmail("taro@waseda.jp"), true);
  assert.equal(core.isWasedaEmail("taro@fuji.waseda.jp"), true);
  assert.equal(core.isWasedaEmail("Taro@RURI.WASEDA.JP"), true);
  assert.equal(core.isWasedaEmail("taro@gmail.com"), false);
  assert.equal(core.isWasedaEmail("taro@notwaseda.jp"), false);
  assert.equal(core.isWasedaEmail("taro@waseda.jp.example.com"), false);
  assert.equal(core.isWasedaEmail(""), false);
});

test("早稲田アカウントが1件だけのとき自動選択候補を返し，複数のときは返さない", () => {
  const single = core.findSingleWasedaAccount([
    { email: "personal@gmail.com", id: 1 },
    { email: "taro@fuji.waseda.jp", id: 2 },
  ]);
  assert.equal(single?.id, 2);

  const duplicated = core.findSingleWasedaAccount([
    { email: "taro@fuji.waseda.jp", id: 1 },
    { email: "TARO@FUJI.WASEDA.JP", id: 2 },
  ]);
  assert.equal(duplicated?.id, 1);

  const multiple = core.findSingleWasedaAccount([
    { email: "taro@fuji.waseda.jp", id: 1 },
    { email: "jiro@ruri.waseda.jp", id: 2 },
  ]);
  assert.equal(multiple, null);

  assert.equal(core.findSingleWasedaAccount([{ email: "personal@gmail.com" }]), null);
});

test("Microsoftのページ判定：パスワード・メール入力画面には介入しない", () => {
  const kmsiDoc = makeDoc({
    'form[action*="/kmsi"]': makeElement(),
    "#idSIButton9": makeElement(),
  });
  assert.equal(core.classifyMicrosoftPage(kmsiDoc), "kmsi");

  const passwordDoc = makeDoc({
    'input[name="passwd"]': makeElement(),
    '[role="button"][data-test-id], #tilesHolder [data-test-id]': makeElement(),
  });
  assert.equal(core.classifyMicrosoftPage(passwordDoc), "none");

  const emailDoc = makeDoc({
    'input[name="loginfmt"]': makeElement(),
  });
  assert.equal(core.classifyMicrosoftPage(emailDoc), "none");

  const pickerDoc = makeDoc({
    'input[name="passwd"]': makeElement({ type: "hidden" }),
    'input[name="loginfmt"]': makeElement({ moveOffScreen: true }),
    '[role="button"][data-test-id], #tilesHolder [data-test-id]': makeElement(),
  });
  assert.equal(core.classifyMicrosoftPage(pickerDoc), "accountPicker");
});

test("設定未保存時はログイン補助がデフォルト有効で，SAML URLとフロー有効期限を正しく判定する", () => {
  assert.equal(core.isExtensionEnabled({}), true);
  assert.equal(core.isExtensionEnabled({ enabled: true }), true);
  assert.equal(core.isExtensionEnabled({ enabled: false }), false);

  assert.equal(
    core.isWasedaSamlUrl("https://login.microsoftonline.com/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2?SAMLRequest=abc"),
    true
  );
  assert.equal(core.isWasedaSamlUrl("https://login.microsoftonline.com/common/oauth2/authorize"), false);

  const now = 1_000_000;
  assert.equal(core.isFlowActive(now - 10_000, now), true);
  assert.equal(core.isFlowActive(now - 121_000, now), false);
  assert.equal(core.isFlowActive(now + 10_000, now), false);
});
