import type { VercelRequest, VercelResponse } from "@vercel/node";
import { bearerToken, queryParam, sendJson } from "../../../server/line/http";
import { pushTextMessage, resolveChannelAccessToken } from "../../../server/line/messaging";
import { insertMessage } from "../../../server/line/store";
import { getSupabaseAdmin } from "../../../server/line/supabaseAdmin";
import { getTenantBySlug } from "../../../server/line/tenants";
import { PLATFORM_TENANT_SLUG } from "../../../server/line/types";

async function assertAdmin(req: VercelRequest): Promise<boolean> {
  const token = bearerToken(req);
  if (!token) return false;
  const adminToken = process.env.LINE_ADMIN_TOKEN?.trim();
  if (adminToken && token === adminToken) return true;
  const sb = getSupabaseAdmin();
  if (!sb) return false;
  const { data, error } = await sb.auth.getUser(token);
  return Boolean(data.user) && !error;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }
  if (!(await assertAdmin(req))) {
    sendJson(res, 401, { error: "unauthorized" });
    return;
  }

  const body = (typeof req.body === "object" && req.body) || {};
  const tenantSlug =
    (typeof body.tenant === "string" && body.tenant) || queryParam(req, "tenant") || PLATFORM_TENANT_SLUG;
  const to = typeof body.to === "string" ? body.to.trim() : "";
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!to || !text) {
    sendJson(res, 400, { error: "missing_to_or_text" });
    return;
  }

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) {
    sendJson(res, 404, { error: "tenant_not_found" });
    return;
  }

  try {
    const token = await resolveChannelAccessToken(tenant);
    await pushTextMessage(token, to, text);
    await insertMessage({
      tenantSlug: tenant.slug,
      lineUserId: to,
      direction: "outbound",
      eventType: "push",
      messageType: "text",
      text,
    });
    sendJson(res, 200, { ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "push_failed";
    sendJson(res, 502, { error: message.slice(0, 200) });
  }
}
