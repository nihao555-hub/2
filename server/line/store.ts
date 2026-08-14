import { getSupabaseAdmin } from "./supabaseAdmin";
import type { LineTenant } from "./types";

export type OAuthStateRecord = {
  state: string;
  tenantSlug: string;
  codeVerifier: string;
  nonce: string;
  returnTo: string;
};

export async function saveOAuthState(record: OAuthStateRecord): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  await sb.from("line_oauth_states").insert({
    state: record.state,
    tenant_slug: record.tenantSlug,
    code_verifier: record.codeVerifier,
    nonce: record.nonce,
    return_to: record.returnTo,
    expires_at: expires,
  });
}

export async function consumeOAuthState(state: string): Promise<OAuthStateRecord | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return null;
  const { data } = await sb
    .from("line_oauth_states")
    .select("state, tenant_slug, code_verifier, nonce, return_to, expires_at")
    .eq("state", state)
    .maybeSingle();
  if (!data) return null;
  await sb.from("line_oauth_states").delete().eq("state", state);
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) return null;
  return {
    state: data.state,
    tenantSlug: data.tenant_slug,
    codeVerifier: data.code_verifier,
    nonce: data.nonce ?? "",
    returnTo: data.return_to ?? "",
  };
}

export async function upsertUserLink(input: {
  tenant: LineTenant;
  lineUserId: string;
  displayName: string;
  pictureUrl?: string;
  email?: string;
  friendFlag: boolean;
  accessToken?: string;
  refreshToken?: string;
  idToken?: string;
  expiresIn?: number;
}): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  const expiresAt = input.expiresIn
    ? new Date(Date.now() + input.expiresIn * 1000).toISOString()
    : null;
  await sb.from("line_user_links").upsert(
    {
      tenant_id: tenantIdOrNull(input.tenant),
      tenant_slug: input.tenant.slug,
      line_user_id: input.lineUserId,
      display_name: input.displayName,
      picture_url: input.pictureUrl ?? "",
      email: input.email ?? "",
      friend_flag: input.friendFlag,
      login_access_token: input.accessToken ?? "",
      login_refresh_token: input.refreshToken ?? "",
      id_token: input.idToken ?? "",
      token_expires_at: expiresAt,
      authorized_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "tenant_slug,line_user_id" },
  );
}

export async function updateFriendship(tenantSlug: string, lineUserId: string, friendFlag: boolean) {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  await sb
    .from("line_user_links")
    .update({ friend_flag: friendFlag, last_seen_at: new Date().toISOString() })
    .eq("tenant_slug", tenantSlug)
    .eq("line_user_id", lineUserId);
}

export async function insertMessage(input: {
  tenantSlug: string;
  lineUserId: string;
  direction: "inbound" | "outbound";
  eventType: string;
  messageType: string;
  text: string;
  raw?: unknown;
}) {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  await sb.from("line_messages").insert({
    tenant_slug: input.tenantSlug,
    line_user_id: input.lineUserId,
    direction: input.direction,
    event_type: input.eventType,
    message_type: input.messageType,
    text: input.text,
    raw: input.raw ?? {},
  });
}

function tenantIdOrNull(tenant: LineTenant): string | null {
  if (tenant.id === "00000000-0000-0000-0000-000000000001") return null;
  return tenant.id;
}
