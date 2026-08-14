import type { VercelRequest, VercelResponse } from "@vercel/node";
import { fetchFriendship, verifyIdToken } from "../../../server/line/oauth";
import { queryParam, sendJson } from "../../../server/line/http";
import { upsertUserLink } from "../../../server/line/store";
import { getTenantBySlug, publicTenantView } from "../../../server/line/tenants";
import { PLATFORM_TENANT_SLUG } from "../../../server/line/types";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    const slug = queryParam(req, "tenant") || PLATFORM_TENANT_SLUG;
    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      sendJson(res, 404, { configured: false, tenant: slug });
      return;
    }
    sendJson(res, 200, { configured: true, ...publicTenantView(tenant) });
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  const body = (typeof req.body === "object" && req.body) || {};
  const tenantSlug =
    (typeof body.tenant === "string" && body.tenant) || queryParam(req, "tenant") || PLATFORM_TENANT_SLUG;
  const idToken = typeof body.idToken === "string" ? body.idToken : "";
  const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
  if (!idToken) {
    sendJson(res, 400, { error: "missing_id_token" });
    return;
  }

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.loginChannelId) {
    sendJson(res, 404, { error: "tenant_not_found" });
    return;
  }

  try {
    const claims = await verifyIdToken({ idToken, clientId: tenant.loginChannelId });
    let friendFlag = false;
    if (accessToken) {
      try {
        friendFlag = await fetchFriendship(accessToken);
      } catch {
        friendFlag = false;
      }
    }
    await upsertUserLink({
      tenant,
      lineUserId: claims.sub,
      displayName: claims.name ?? "",
      pictureUrl: claims.picture,
      email: claims.email,
      friendFlag,
      accessToken,
      idToken,
    });
    sendJson(res, 200, {
      ok: true,
      userId: claims.sub,
      displayName: claims.name ?? "",
      friend: friendFlag,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "liff_session_failed";
    sendJson(res, 401, { error: message.slice(0, 200) });
  }
}
