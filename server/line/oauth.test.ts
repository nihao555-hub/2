import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { buildLineAuthorizeUrl, DEFAULT_LOGIN_SCOPES, LINE_AUTHORIZE_URL } from "./oauth.ts";
import { codeChallengeS256, generateCodeVerifier, generateOAuthState } from "./pkce.ts";

test("PKCE verifier is unreserved and long enough", () => {
  const verifier = generateCodeVerifier();
  assert.match(verifier, /^[A-Za-z0-9_-]+$/);
  assert.ok(verifier.length >= 43);
});

test("S256 challenge is base64url(sha256(verifier))", () => {
  const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
  const expected = createHash("sha256").update(verifier).digest("base64url");
  assert.equal(codeChallengeS256(verifier), expected);
});

test("authorize URL includes LINE Login + bot_prompt + PKCE", () => {
  const verifier = generateCodeVerifier();
  const state = generateOAuthState();
  const url = new URL(
    buildLineAuthorizeUrl({
      clientId: "1234567890",
      redirectUri: "https://example.com/api/line/oauth/callback",
      state,
      nonce: "n1",
      codeVerifier: verifier,
      botPrompt: "aggressive",
      uiLocales: "zh-CN th en",
    }),
  );
  assert.equal(`${url.origin}${url.pathname}`, LINE_AUTHORIZE_URL);
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("client_id"), "1234567890");
  assert.equal(url.searchParams.get("redirect_uri"), "https://example.com/api/line/oauth/callback");
  assert.equal(url.searchParams.get("state"), state);
  assert.equal(url.searchParams.get("scope"), DEFAULT_LOGIN_SCOPES);
  assert.equal(url.searchParams.get("bot_prompt"), "aggressive");
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("code_challenge"), codeChallengeS256(verifier));
  assert.equal(url.searchParams.get("nonce"), "n1");
});

test("desktop QR login sets initial_amr_display=lineqr", () => {
  const url = new URL(
    buildLineAuthorizeUrl({
      clientId: "123",
      redirectUri: "https://example.com/cb",
      state: "s",
      codeVerifier: generateCodeVerifier(),
      initialAmrDisplay: "lineqr",
    }),
  );
  assert.equal(url.searchParams.get("initial_amr_display"), "lineqr");
  assert.equal(url.searchParams.get("bot_prompt"), "aggressive");
});
