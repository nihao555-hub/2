import type { VercelRequest, VercelResponse } from "@vercel/node";
import { buildLineAuthorizeUrl, loginScopesFromEnv } from "../../../server/line/oauth";
import { generateCodeVerifier, generateNonce, generateOAuthState } from "../../../server/line/pkce";
import {
  cookieHeader,
  headerValue,
  queryParam,
  requestOrigin,
  sendJson,
  sendRedirect,
} from "../../../server/line/http";
import { saveOAuthState } from "../../../server/line/store";
import { getTenantBySlug, oauthCallbackUrl } from "../../../server/line/tenants";
import { PLATFORM_TENANT_SLUG } from "../../../server/line/types";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  const tenantSlug = queryParam(req, "tenant") || PLATFORM_TENANT_SLUG;
  const returnTo = queryParam(req, "return_to") || "/line/connected";
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant || tenant.status === "disabled") {
    sendJson(res, 404, { error: "tenant_not_found", tenant: tenantSlug });
    return;
  }
  if (!tenant.loginChannelId || !tenant.loginChannelSecret) {
    sendJson(res, 503, { error: "line_login_not_configured", tenant: tenantSlug });
    return;
  }

  const origin = requestOrigin(req);
  const redirectUri = oauthCallbackUrl(origin);
  const state = generateOAuthState();
  const codeVerifier = generateCodeVerifier();
  const nonce = generateNonce();
  const record = { state, tenantSlug: tenant.slug, codeVerifier, nonce, returnTo };
  await saveOAuthState(record);

  const forceQr = queryParam(req, "qr") === "1";
  const ua = headerValue(req, "user-agent");
  const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(ua);
  const authorizeUrl = buildLineAuthorizeUrl({
    clientId: tenant.loginChannelId,
    redirectUri,
    state,
    nonce,
    codeVerifier,
    scope: loginScopesFromEnv(),
    botPrompt: "aggressive",
    uiLocales: "zh-CN th en",
    initialAmrDisplay: forceQr || !isMobile ? "lineqr" : undefined,
  });

  sendRedirect(res, authorizeUrl, [
    cookieHeader("olink_line_state", state, { maxAge: 600 }),
    cookieHeader("olink_line_verifier", codeVerifier, { maxAge: 600 }),
    cookieHeader("olink_line_tenant", tenant.slug, { maxAge: 600 }),
    cookieHeader("olink_line_nonce", nonce, { maxAge: 600 }),
    cookieHeader("olink_line_return", returnTo, { maxAge: 600 }),
  ]);
}
