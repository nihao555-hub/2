import type { LineIdTokenPayload, LineOAuthTokenResponse, LineProfile } from "./types";
import { codeChallengeS256 } from "./pkce";

export const LINE_AUTHORIZE_URL = "https://access.line.me/oauth2/v2.1/authorize";
export const LINE_TOKEN_URL = "https://api.line.me/oauth2/v2.1/token";
export const LINE_VERIFY_ID_TOKEN_URL = "https://api.line.me/oauth2/v2.1/verify";
export const LINE_PROFILE_URL = "https://api.line.me/v2/profile";
export const LINE_FRIENDSHIP_URL = "https://api.line.me/friendship/v1/status";

export const DEFAULT_LOGIN_SCOPES = "profile openid";

export type BotPrompt = "normal" | "aggressive";

export type AuthorizeUrlParams = {
  clientId: string;
  redirectUri: string;
  state: string;
  scope?: string;
  nonce?: string;
  codeVerifier: string;
  botPrompt?: BotPrompt;
  uiLocales?: string;
  /** Desktop: show LINE's official QR login instead of email. */
  initialAmrDisplay?: "lineqr";
};

export function buildLineAuthorizeUrl(params: AuthorizeUrlParams): string {
  const url = new URL(LINE_AUTHORIZE_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("state", params.state);
  url.searchParams.set("scope", params.scope ?? DEFAULT_LOGIN_SCOPES);
  url.searchParams.set("bot_prompt", params.botPrompt ?? "aggressive");
  url.searchParams.set("code_challenge", codeChallengeS256(params.codeVerifier));
  url.searchParams.set("code_challenge_method", "S256");
  if (params.nonce) url.searchParams.set("nonce", params.nonce);
  if (params.uiLocales) url.searchParams.set("ui_locales", params.uiLocales);
  if (params.initialAmrDisplay) url.searchParams.set("initial_amr_display", params.initialAmrDisplay);
  return url.toString();
}

async function readJson<T>(res: Response, label: string): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${label}_failed:${res.status}:${text.slice(0, 300)}`);
  }
  return JSON.parse(text) as T;
}

export async function exchangeAuthorizationCode(input: {
  code: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
  codeVerifier: string;
}): Promise<LineOAuthTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: input.code,
    redirect_uri: input.redirectUri,
    client_id: input.clientId,
    client_secret: input.clientSecret,
    code_verifier: input.codeVerifier,
  });
  const res = await fetch(LINE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return readJson<LineOAuthTokenResponse>(res, "line_token");
}

export async function fetchLineProfile(accessToken: string): Promise<LineProfile> {
  const res = await fetch(LINE_PROFILE_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return readJson<LineProfile>(res, "line_profile");
}

export async function fetchFriendship(accessToken: string): Promise<boolean> {
  const res = await fetch(LINE_FRIENDSHIP_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await readJson<{ friendFlag: boolean }>(res, "line_friendship");
  return Boolean(data.friendFlag);
}

export async function verifyIdToken(input: {
  idToken: string;
  clientId: string;
  nonce?: string;
}): Promise<LineIdTokenPayload> {
  const body = new URLSearchParams({
    id_token: input.idToken,
    client_id: input.clientId,
  });
  if (input.nonce) body.set("nonce", input.nonce);
  const res = await fetch(LINE_VERIFY_ID_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return readJson<LineIdTokenPayload>(res, "line_id_token");
}

export function loginScopesFromEnv(): string {
  const raw = process.env.LINE_LOGIN_SCOPES?.trim();
  return raw || DEFAULT_LOGIN_SCOPES;
}
