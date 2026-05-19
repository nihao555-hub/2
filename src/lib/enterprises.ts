import i18n from "../i18n";
import { getSupabase, isSupabaseConfigured } from "./supabase";

export type EnterpriseEntry = {
  id: string;
  created_at: string;
  company_name: string;
  contact_name: string;
  phone: string;
  business_intro: string;
  address: string;
  resource_needs: string;
  locale: string | null;
};

export type EnterpriseEntryPayload = {
  companyName: string;
  contactName: string;
  phone: string;
  businessIntro: string;
  address: string;
  resourceNeeds: string;
};

export function isEnterpriseStorageEnabled(): boolean {
  return isSupabaseConfigured();
}

export async function fetchEnterpriseEntries(): Promise<{
  data: EnterpriseEntry[];
  error?: string;
}> {
  const sb = getSupabase();
  if (!sb) return { data: [], error: "supabase_not_configured" };

  const { data, error } = await sb
    .from("enterprise_entries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as EnterpriseEntry[] };
}

export async function submitEnterpriseEntry(
  payload: EnterpriseEntryPayload,
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const { error } = await sb.from("enterprise_entries").insert({
    company_name: payload.companyName.trim(),
    contact_name: payload.contactName.trim(),
    phone: payload.phone.trim(),
    business_intro: payload.businessIntro.trim(),
    address: payload.address.trim(),
    resource_needs: payload.resourceNeeds.trim(),
    locale: i18n.language,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
