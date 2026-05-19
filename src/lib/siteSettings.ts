import {
  type SupportChannel,
  buildChannelsFromMap,
  buildChannelsFromEnv,
} from "../app/config/supportChannels";
import { getSupabase, isSupabaseConfigured } from "./supabase";

export type SiteSettingsMap = Record<string, string>;

export const SITE_SETTING_KEYS = [
  "whatsapp_number",
  "line_id",
  "wechat_id",
  "wechat_url",
  "office_address",
] as const;

const KEYS = SITE_SETTING_KEYS;

export async function fetchSiteSettings(): Promise<SiteSettingsMap> {
  const sb = getSupabase();
  if (!sb) return {};

  const { data, error } = await sb.from("site_settings").select("key, value");
  if (error || !data) return {};

  const map: SiteSettingsMap = {};
  for (const row of data) {
    map[row.key] = row.value ?? "";
  }
  return map;
}

export async function saveSiteSettings(updates: SiteSettingsMap): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const rows = KEYS.filter((k) => k in updates).map((key) => ({
    key,
    value: updates[key] ?? "",
    updated_at: new Date().toISOString(),
  }));

  const { error } = await sb.from("site_settings").upsert(rows);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function resolveSupportChannels(settings: SiteSettingsMap): SupportChannel[] {
  const fromDb = buildChannelsFromMap(settings);
  if (fromDb.length > 0) return fromDb;
  return buildChannelsFromEnv();
}

export function isUsingDatabaseSettings(settings: SiteSettingsMap): boolean {
  if (!isSupabaseConfigured()) return false;
  return KEYS.some((k) => (settings[k] ?? "").trim().length > 0);
}

export const DEFAULT_OFFICE_ADDRESS =
  "NO.9 M.4, Phananikhom, Nikhom Pattana, Rayong 21180 Nikhom Phatthana District, Rayong 21180";
