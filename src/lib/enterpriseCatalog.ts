import { getSupabase, isSupabaseConfigured } from "./supabase";
import { normalizeCatalogLocale, type CatalogLocale } from "./catalogLocale";

export type EnterpriseCatalogRow = {
  id: string;
  created_at: string;
  updated_at: string;
  locale: CatalogLocale;
  sort_order: number;
  published: boolean;
  name: string;
  region: string;
  industry: string;
  segments: string[];
  summary: string;
};

export type EnterpriseCatalogInput = {
  locale: CatalogLocale;
  sort_order: number;
  published: boolean;
  name: string;
  region: string;
  industry: string;
  segments: string[];
  summary: string;
};

export function isEnterpriseCatalogEnabled(): boolean {
  return isSupabaseConfigured();
}

export async function fetchPublishedEnterpriseCatalog(
  locale: string,
): Promise<{ data: EnterpriseCatalogRow[]; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { data: [], error: "supabase_not_configured" };

  const loc = normalizeCatalogLocale(locale);
  const { data, error } = await sb
    .from("enterprise_catalog")
    .select("*")
    .eq("locale", loc)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as EnterpriseCatalogRow[] };
}

export async function fetchAllEnterpriseCatalog(
  locale?: CatalogLocale,
): Promise<{ data: EnterpriseCatalogRow[]; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { data: [], error: "supabase_not_configured" };

  let q = sb.from("enterprise_catalog").select("*").order("sort_order", { ascending: true });
  if (locale) q = q.eq("locale", locale);

  const { data, error } = await q;
  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as EnterpriseCatalogRow[] };
}

export async function upsertEnterpriseCatalog(
  input: EnterpriseCatalogInput & { id?: string },
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const row = {
    locale: input.locale,
    sort_order: input.sort_order,
    published: input.published,
    name: input.name.trim(),
    region: input.region.trim(),
    industry: input.industry.trim(),
    segments: input.segments,
    summary: input.summary.trim(),
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { error } = await sb.from("enterprise_catalog").update(row).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    return { ok: true, id: input.id };
  }

  const { data, error } = await sb.from("enterprise_catalog").insert(row).select("id").single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data?.id as string };
}

export async function deleteEnterpriseCatalog(id: string): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const { error } = await sb.from("enterprise_catalog").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function parseSegmentsInput(raw: string): string[] {
  return raw
    .split(/[,，;；\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
