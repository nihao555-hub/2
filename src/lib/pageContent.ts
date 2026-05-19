import type { Data } from "@puckeditor/core";
import { getSupabase, isSupabaseConfigured } from "./supabase";

export type PageSlug = "home" | "services";
export type PageLocale = "zh" | "en" | "th";

const EMPTY_DATA: Data = { root: { props: {} }, content: [] };

export function isPageContentEmpty(data: Data | null | undefined): boolean {
  return !data?.content?.length;
}

export async function fetchPageContent(slug: PageSlug, locale: string): Promise<Data | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const loc = normalizeLocale(locale);
  const { data, error } = await sb
    .from("page_content")
    .select("content")
    .eq("slug", slug)
    .eq("locale", loc)
    .maybeSingle();

  if (error || !data?.content) return null;
  return data.content as Data;
}

export async function savePageContent(
  slug: PageSlug,
  locale: PageLocale,
  content: Data,
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const { error } = await sb.from("page_content").upsert({
    slug,
    locale,
    content,
    updated_at: new Date().toISOString(),
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function listPageContentRows(): Promise<
  { slug: string; locale: string; updated_at: string; blockCount: number }[]
> {
  const sb = getSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from("page_content")
    .select("slug, locale, content, updated_at")
    .order("slug")
    .order("locale");

  if (error || !data) return [];

  return data.map((row) => {
    const content = row.content as Data;
    return {
      slug: row.slug,
      locale: row.locale,
      updated_at: row.updated_at,
      blockCount: content?.content?.length ?? 0,
    };
  });
}

export function normalizeLocale(locale: string): PageLocale {
  if (locale.startsWith("en")) return "en";
  if (locale.startsWith("th")) return "th";
  return "zh";
}

export function canUsePageBuilder(): boolean {
  return isSupabaseConfigured();
}

export { EMPTY_DATA };
