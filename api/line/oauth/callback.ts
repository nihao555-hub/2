import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  exchangeAuthorizationCode,
  fetchFriendship,
  fetchLineProfile,
  verifyIdToken,
} from "../../../server/line/oauth";
import { cookieHeader, parseCookies, queryParam, requestOrigin, sendRedirect } from "../../../server/line/http";
import { consumeOAuthState, upsertUserLink } from "../../../server/line/store";
import { getTenantBySlug, oauthCallbackUrl, successRedirectUrl } from "../../../server/line/tenants";
import { PLATFORM_TENANT_SLUG } from "../../../server/line/types";

function clearOauthCookies() {
  return ["olink_line_state", "olink_line_verifier", "olink_line_tenant", "olink_line_nonce", "olink_line_return"].map(
    (name) => cookieHeader(name, "", { maxAge: 0 }),
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = requestOrigin(req);
  const cookies = parseCookies(req.headers.cookie);
  const error = queryParam(req, "error");
  const state = queryParam(req, "state");
  const code = queryParam(req, "code");
  const friendshipChanged = queryParam(req, "friendship_status_changed");

  const fail = (reason: string) => {
    sendRedirect(res, successRedirectUrl(origin, { ok: "0", error: reason }), clearOauthCookies());
  };

  if (error) {
    fail(error);
    return;
  }
  if (!code || !state) {
    fail("missing_code");
    return;
  }
  if (!cookies.olink_line_state || cookies.olink_line_state !== state) {
    fail("state_mismatch");
    return;
  }

  const dbState = await consumeOAuthState(state);
  const tenantSlug = dbState?.tenantSlug || cookies.olink_line_tenant || PLATFORM_TENANT_SLUG;
  const codeVerifier = dbState?.codeVerifier || cookies.olink_line_verifier || "";
  const nonce = dbState?.nonce || cookies.olink_line_nonce || "";
  if (!codeVerifier) {
    fail("missing_pkce");
    return;
  }

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.loginChannelId || !tenant.loginChannelSecret) {
    fail("tenant_not_configured");
    return;
  }

  try {
    const tokens = await exchangeAuthorizationCode({
      code,
      redirectUri: oauthCallbackUrl(origin),
      clientId: tenant.loginChannelId,
      clientSecret: tenant.loginChannelSecret,
      codeVerifier,
    });

    const profile = await fetchLineProfile(tokens.access_token);
    let email = "";
    if (tokens.id_token) {
      const idClaims = await verifyIdToken({
        idToken: tokens.id_token,
        clientId: tenant.loginChannelId,
        nonce: nonce || undefined,
      });
      email = idClaims.email ?? "";
    }

    let friendFlag = false;
    try {
      friendFlag = await fetchFriendship(tokens.access_token);
    } catch {
      friendFlag = friendshipChanged === "true";
    }

    await upsertUserLink({
      tenant,
      lineUserId: profile.userId,
      displayName: profile.displayName,
      pictureUrl: profile.pictureUrl,
      email,
      friendFlag,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      idToken: tokens.id_token,
      expiresIn: tokens.expires_in,
    });

    sendRedirect(
      res,
      successRedirectUrl(origin, {
        ok: "1",
        tenant: tenant.slug,
        friend: friendFlag ? "1" : "0",
        name: profile.displayName,
      }),
      clearOauthCookies(),
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "oauth_failed";
    fail(message.slice(0, 80));
  }
}
