import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  inboundText,
  parseWebhookBody,
  replyTextMessage,
  resolveChannelAccessToken,
  sourceUserId,
  verifyLineSignature,
} from "../../../server/line/messaging";
import { headerValue, queryParam, readRawBody, sendJson } from "../../../server/line/http";
import { insertMessage, updateFriendship, upsertUserLink } from "../../../server/line/store";
import { getTenantByBotUserId, getTenantBySlug, rememberBotUserId } from "../../../server/line/tenants";
import { PLATFORM_TENANT_SLUG } from "../../../server/line/types";

export const config = {
  api: { bodyParser: false },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    sendJson(res, 200, { ok: true, service: "line-webhook" });
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "method_not_allowed" });
    return;
  }

  const raw = await readRawBody(req);
  const rawText = raw.toString("utf8");
  const signature = headerValue(req, "x-line-signature");
  const slugHint = queryParam(req, "tenant");

  let destination = "";
  try {
    destination = (JSON.parse(rawText) as { destination?: string }).destination ?? "";
  } catch {
    sendJson(res, 400, { error: "invalid_json" });
    return;
  }

  const tenant =
    (slugHint ? await getTenantBySlug(slugHint) : null) ||
    (await getTenantByBotUserId(destination)) ||
    (await getTenantBySlug(PLATFORM_TENANT_SLUG));

  if (!tenant) {
    sendJson(res, 404, { error: "tenant_not_found" });
    return;
  }

  const secret = tenant.messagingChannelSecret;
  if (!secret || !verifyLineSignature(raw, secret, signature)) {
    sendJson(res, 401, { error: "invalid_signature" });
    return;
  }

  const body = parseWebhookBody(rawText);
  await rememberBotUserId(tenant, body.destination);

  let token = "";
  const needReply = body.events.some((event) => event.type === "message" && tenant.autoReplyEnabled);
  if (needReply) {
    try {
      token = await resolveChannelAccessToken(tenant);
    } catch {
      token = "";
    }
  }

  for (const event of body.events) {
    const userId = sourceUserId(event);
    if (!userId) continue;

    if (event.type === "follow") {
      await updateFriendship(tenant.slug, userId, true);
      await upsertUserLink({
        tenant,
        lineUserId: userId,
        displayName: "",
        friendFlag: true,
      });
    } else if (event.type === "unfollow") {
      await updateFriendship(tenant.slug, userId, false);
    } else if (event.type === "message") {
      const text = inboundText(event) ?? "";
      await insertMessage({
        tenantSlug: tenant.slug,
        lineUserId: userId,
        direction: "inbound",
        eventType: event.type,
        messageType: (event.message as { type?: string }).type ?? "unknown",
        text,
        raw: event,
      });
      const replyToken = "replyToken" in event ? String(event.replyToken ?? "") : "";
      if (token && replyToken && tenant.autoReplyEnabled && tenant.autoReplyText) {
        try {
          await replyTextMessage(token, replyToken, tenant.autoReplyText);
          await insertMessage({
            tenantSlug: tenant.slug,
            lineUserId: userId,
            direction: "outbound",
            eventType: "reply",
            messageType: "text",
            text: tenant.autoReplyText,
          });
        } catch {
          /* reply window is short; ignore */
        }
      }
    }
  }

  sendJson(res, 200, { ok: true });
}
