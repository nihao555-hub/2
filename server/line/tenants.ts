import { buildLineAddFriendUrl } from "../../src/lib/line/addFriend";
import { getSupabaseAdmin } from "./supabaseAdmin";
import { PLATFORM_TENANT_SLUG, type LineTenant } from "./types";

const PLATFORM_ID = "00000000-0000-0000-0000-000000000001";

type TenantRow = {
  id: string;
  slug: string;
  name: string;
  status: LineTenant["status"];
  login_channel_id: string | null;
  login_channel_secret: string | null;
  liff_id: string | null;
  messaging_channel_id: string | null;
  messaging_channel_secret: string | null;
  channel_access_token: string | null;
  oa_basic_id: string | null;
  bot_user_id: string | null;
  auto_reply_enabled: boolean | null;
  auto_reply_text: string | null;
};

function fromRow(row: TenantRow): LineTenant {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    status: row.status,
    loginChannelId: row.login_channel_id ?? "",
    loginChannelSecret: row.login_channel_secret ?? "",
    liffId: row.liff_id ?? "",
    messagingChannelId: row.messaging_channel_id ?? "",
    messagingChannelSecret: row.messaging_channel_secret ?? "",
    channelAccessToken: row.channel_access_token ?? "",
    oaBasicId: row.oa_basic_id ?? "",
    botUserId: row.bot_user_id ?? "",
    autoReplyEnabled: row.auto_reply_enabled !== false,
    autoReplyText:
      row.auto_reply_text?.trim() || "已收到您的消息，顾问会尽快回复。",
  };
}

export function platformTenantFromEnv(): LineTenant | null {
  const loginChannelId = process.env.LINE_LOGIN_CHANNEL_ID?.trim() ?? "";
  const loginChannelSecret = process.env.LINE_LOGIN_CHANNEL_SECRET?.trim() ?? "";
  if (!loginChannelId || !loginChannelSecret) return null;
  return {
    id: PLATFORM_ID,
    slug: PLATFORM_TENANT_SLUG,
    name: process.env.LINE_PLATFORM_NAME?.trim() || "O-Link",
    status: "active",
    loginChannelId,
    loginChannelSecret,
    liffId: process.env.LINE_LIFF_ID?.trim() || process.env.VITE_LINE_LIFF_ID?.trim() || "",
    messagingChannelId: process.env.LINE_MESSAGING_CHANNEL_ID?.trim() ?? "",
    messagingChannelSecret: process.env.LINE_MESSAGING_CHANNEL_SECRET?.trim() ?? "",
    channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim() ?? "",
    oaBasicId: process.env.LINE_OA_BASIC_ID?.trim() ?? "",
    botUserId: process.env.LINE_BOT_USER_ID?.trim() ?? "",
    autoReplyEnabled: process.env.LINE_AUTO_REPLY !== "0",
    autoReplyText: process.env.LINE_AUTO_REPLY_TEXT?.trim() || "已收到您的消息，顾问会尽快回复。",
  };
}

function mergePlatformEnv(row: LineTenant): LineTenant {
  if (row.slug !== PLATFORM_TENANT_SLUG) return row;
  const env = platformTenantFromEnv();
  if (!env) return row;
  return {
    ...row,
    loginChannelId: row.loginChannelId || env.loginChannelId,
    loginChannelSecret: row.loginChannelSecret || env.loginChannelSecret,
    liffId: row.liffId || env.liffId,
    messagingChannelId: row.messagingChannelId || env.messagingChannelId,
    messagingChannelSecret: row.messagingChannelSecret || env.messagingChannelSecret,
    channelAccessToken: row.channelAccessToken || env.channelAccessToken,
    oaBasicId: row.oaBasicId || env.oaBasicId,
    botUserId: row.botUserId || env.botUserId,
  };
}

export async function getTenantBySlug(slug: string): Promise<LineTenant | null> {
  const normalized = (slug || PLATFORM_TENANT_SLUG).trim() || PLATFORM_TENANT_SLUG;
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("line_tenants")
      .select("*")
      .eq("slug", normalized)
      .maybeSingle();
    if (!error && data) return mergePlatformEnv(fromRow(data as TenantRow));
  }
  if (normalized === PLATFORM_TENANT_SLUG) return platformTenantFromEnv();
  return null;
}

export async function getTenantByBotUserId(botUserId: string): Promise<LineTenant | null> {
  const id = botUserId.trim();
  if (!id) return null;
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("line_tenants")
      .select("*")
      .eq("bot_user_id", id)
      .maybeSingle();
    if (!error && data) return mergePlatformEnv(fromRow(data as TenantRow));
  }
  const platform = platformTenantFromEnv();
  if (platform?.botUserId === id) return platform;
  return null;
}

export async function rememberBotUserId(tenant: LineTenant, botUserId: string) {
  if (!botUserId || tenant.botUserId === botUserId) return;
  const sb = getSupabaseAdmin();
  if (!sb || tenant.id === PLATFORM_ID) return;
  await sb.from("line_tenants").update({ bot_user_id: botUserId }).eq("id", tenant.id);
}

export function publicTenantView(tenant: LineTenant) {
  return {
    slug: tenant.slug,
    name: tenant.name,
    status: tenant.status,
    loginChannelId: tenant.loginChannelId,
    liffId: tenant.liffId,
    oaBasicId: tenant.oaBasicId,
    addFriendUrl: buildLineAddFriendUrl(tenant.oaBasicId) ?? "",
    loginConfigured: Boolean(tenant.loginChannelId && tenant.loginChannelSecret),
    messagingConfigured: Boolean(
      tenant.channelAccessToken || (tenant.messagingChannelId && tenant.messagingChannelSecret),
    ),
  };
}

export function oauthCallbackUrl(origin: string): string {
  return (process.env.LINE_OAUTH_CALLBACK_URL || `${origin}/api/line/oauth/callback`).trim();
}

export function successRedirectUrl(origin: string, params: Record<string, string>): string {
  const base = (process.env.LINE_OAUTH_SUCCESS_REDIRECT || `${origin}/line/connected`).trim();
  const url = new URL(base, origin);
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }
  return url.toString();
}
