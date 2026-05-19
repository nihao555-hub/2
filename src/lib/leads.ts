import i18n from "../i18n";
import { getSupabase, isSupabaseConfigured } from "./supabase";

export type ContactLeadPayload = {
  /** 联系人姓名 */
  fullName: string;
  phone: string;
  /** 企业名称（存入 business_areas） */
  companyName?: string;
  businessSegment?: string;
  industry?: string;
  businessAreas?: string;
  difficulties: string;
};

export async function submitContactLead(data: ContactLeadPayload): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const company =
    data.companyName?.trim() || data.businessAreas?.trim() || null;

  const { error } = await sb.from("contact_leads").insert({
    full_name: data.fullName.trim(),
    phone: data.phone.trim(),
    business_segment: data.businessSegment || null,
    industry: data.industry?.trim() || null,
    business_areas: company,
    difficulties: data.difficulties.trim(),
    locale: i18n.language,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function submitChatLead(name: string, phone: string): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const { error } = await sb.from("chat_leads").insert({
    name: name.trim(),
    phone: phone.trim(),
    locale: i18n.language,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function isLeadStorageEnabled(): boolean {
  return isSupabaseConfigured();
}
