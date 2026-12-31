"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const core = require("../extension/core.js");

test("isExtensionEnabled defaults to true when unset", () => {
  assert.equal(core.isExtensionEnabled(undefined), true);
  assert.equal(core.isExtensionEnabled(null), true);
  assert.equal(core.isExtensionEnabled(true), true);
  assert.equal(core.isExtensionEnabled(false), false);
});

test("isWasedaEmail matches waseda.jp and its subdomains only", () => {
  assert.equal(core.isWasedaEmail("student@akane.waseda.jp"), true);
  assert.equal(core.isWasedaEmail("STUDENT@FUJI.WASEDA.JP"), true);
  assert.equal(core.isWasedaEmail("staff@waseda.jp"), true);
  assert.equal(core.isWasedaEmail("user@notwaseda.jp"), false);
  assert.equal(core.isWasedaEmail("user@waseda.jp.evil.example"), false);
  assert.equal(core.isWasedaEmail("@waseda.jp"), false);
  assert.equal(core.isWasedaEmail(""), false);
});

test("findSingleWasedaAccount selects only when exactly one Waseda account exists", () => {
  const only = core.findSingleWasedaAccount([
    { email: "personal@outlook.com", id: 1 },
    { email: "taro@akane.waseda.jp", id: 2 },
  ]);
  assert.equal(only?.id, 2);

  const ambiguous = core.findSingleWasedaAccount([
    { email: "taro@akane.waseda.jp", id: 1 },
    { email: "hanako@fuji.waseda.jp", id: 2 },
  ]);
  assert.equal(ambiguous, null);

  assert.equal(core.findSingleWasedaAccount([{ email: "personal@gmail.com", id: 1 }]), null);
});

test("isWasedaSamlUrl validates tenant path and SAML query parameters", () => {
  const valid =
    "https://login.microsoftonline.com/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2?SAMLRequest=abc&RelayState=xyz";
  assert.equal(core.isWasedaSamlUrl(valid), true);
  assert.equal(core.isWasedaSamlUrl("https://login.microsoftonline.com/common/oauth2"), false);
  assert.equal(core.isWasedaSamlUrl("https://example.com/b3865172-9887-4b3a-89ff-95a35b92f4c3/saml2?SAMLRequest=a&RelayState=b"), false);
});

test("isFlowActive accepts timestamps within 2 minutes and rejects stale or future ones", () => {
  const now = 1_700_000_000_000;
  assert.equal(core.isFlowActive(now - 5000, now), true);
  assert.equal(core.isFlowActive(now - core.FLOW_TIMEOUT_MS, now), true);
  assert.equal(core.isFlowActive(now - core.FLOW_TIMEOUT_MS - 1, now), false);
  assert.equal(core.isFlowActive(now + 1000, now), false);
  assert.equal(core.isFlowActive(undefined, now), false);
});

test("classifyMicrosoftPage without saved credentials skips inputs and handles picker/KMSI", () => {
  assert.equal(core.classifyMicrosoftPage({ kmsiForm: {}, kmsiYesButton: {} }), "kmsi");
  assert.equal(core.classifyMicrosoftPage({ wasedaAccountTile: {} }), "accountPicker");
  assert.equal(core.classifyMicrosoftPage({ passwordInput: {}, wasedaAccountTile: {} }), null);
  assert.equal(core.classifyMicrosoftPage({ emailInput: {}, kmsiForm: {}, kmsiYesButton: {} }), null);
  assert.equal(core.classifyMicrosoftPage({}), null);
});

test("classifyMicrosoftPage with saved credentials automates full sign-in and stops on errors", () => {
  const opts = { hasCredentials: true };
  assert.equal(core.classifyMicrosoftPage({ accountTile: {}, passwordInput: {}, submitButton: {} }, opts), "account");
  assert.equal(core.classifyMicrosoftPage({ passwordInput: {}, submitButton: {} }, opts), "password");
  assert.equal(core.classifyMicrosoftPage({ passwordInput: {}, submitButton: {}, hasPasswordError: true }, opts), null);
  assert.equal(core.classifyMicrosoftPage({ emailInput: {}, submitButton: {} }, opts), "email");
  assert.equal(core.classifyMicrosoftPage({ emailInput: {}, submitButton: {}, hasEmailError: true }, opts), null);
  assert.equal(core.classifyMicrosoftPage({ otherAccountTile: {} }, opts), "otherAccount");
  assert.equal(core.classifyMicrosoftPage({ kmsiForm: {}, kmsiYesButton: {} }, opts), "kmsi");
});
