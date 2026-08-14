import {
  LineBotClient,
  channelAccessToken,
  validateSignature,
  webhook,
} from "@line/bot-sdk";
import type { LineTenant } from "./types";

export function verifyLineSignature(
  rawBody: string | Buffer,
  channelSecret: string,
  signature: string | undefined,
): boolean {
  if (!signature || !channelSecret) return false;
  return validateSignature(rawBody, channelSecret, signature);
}

export async function resolveChannelAccessToken(tenant: LineTenant): Promise<string> {
  const stored = tenant.channelAccessToken.trim();
  if (stored) return stored;

  const channelId = tenant.messagingChannelId.trim();
  const channelSecret = tenant.messagingChannelSecret.trim();
  if (!channelId || !channelSecret) {
    throw new Error("missing_messaging_credentials");
  }

  const client = new channelAccessToken.ChannelAccessTokenClient({});
  const issued = await client.issueStatelessChannelTokenByClientSecret(channelId, channelSecret);
  if (!issued.access_token) {
    throw new Error("issue_channel_token_failed");
  }
  return issued.access_token;
}

export function createMessagingClient(channelAccessTokenValue: string): LineBotClient {
  return LineBotClient.fromChannelAccessToken({
    channelAccessToken: channelAccessTokenValue,
  });
}

export async function pushTextMessage(
  channelAccessTokenValue: string,
  to: string,
  text: string,
) {
  const client = createMessagingClient(channelAccessTokenValue);
  return client.pushMessage({
    to,
    messages: [{ type: "text", text }],
  });
}

export async function replyTextMessage(
  channelAccessTokenValue: string,
  replyToken: string,
  text: string,
) {
  const client = createMessagingClient(channelAccessTokenValue);
  return client.replyMessage({
    replyToken,
    messages: [{ type: "text", text }],
  });
}

export function sourceUserId(event: webhook.Event): string | null {
  const source = event.source as { userId?: string } | undefined;
  return source?.userId ?? null;
}

export function inboundText(event: webhook.Event): string | null {
  if (event.type !== "message") return null;
  const message = event.message as { type?: string; text?: string };
  if (message.type === "text" && message.text) return message.text;
  return message.type ? `[${message.type}]` : null;
}

export function parseWebhookBody(raw: string): webhook.CallbackRequest {
  const parsed = JSON.parse(raw) as webhook.CallbackRequest;
  return {
    destination: parsed.destination ?? "",
    events: Array.isArray(parsed.events) ? parsed.events : [],
  };
}
